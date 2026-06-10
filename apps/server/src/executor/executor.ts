import { chromium, Browser, Page } from "playwright";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { RunResult, StepResult, TestFlow, TestStep } from "@easytest/shared";

const screenshotsDir = path.join(__dirname, "..", "..", "screenshots");
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

const DEFAULT_TIMEOUT = 5000;

function parseTimeout(params: Record<string, string>): number {
  const raw = params.timeout;
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TIMEOUT;
}

async function captureScreenshot(page: Page, runId: string, stepId: string): Promise<string> {
  const filename = `${runId}_${stepId}.png`;
  const filePath = path.join(screenshotsDir, filename);
  await page.screenshot({ path: filePath });
  return filename;
}

async function executeStep(page: Page, step: TestStep): Promise<void> {
  const { type, params } = step;
  const timeout = parseTimeout(params);

  switch (type) {
    case "navigate":
      if (!params.url) throw new Error("Missing required param: url");
      await page.goto(params.url, { timeout });
      break;
    case "click":
      if (!params.selector) throw new Error("Missing required param: selector");
      await page.click(params.selector, { timeout });
      break;
    case "fill":
      if (!params.selector) throw new Error("Missing required param: selector");
      await page.fill(params.selector, params.value ?? "", { timeout });
      break;
    case "selectOption":
      if (!params.selector) throw new Error("Missing required param: selector");
      await page.selectOption(params.selector, params.value ?? "", { timeout });
      break;
    case "hover":
      if (!params.selector) throw new Error("Missing required param: selector");
      await page.hover(params.selector, { timeout });
      break;
    case "waitForSelector":
      if (!params.selector) throw new Error("Missing required param: selector");
      await page.waitForSelector(params.selector, { timeout });
      break;
    case "assertText": {
      if (!params.selector) throw new Error("Missing required param: selector");
      const locator = page.locator(params.selector).first();
      const actual = (await locator.textContent({ timeout }))?.trim() ?? "";
      const expected = (params.value ?? "").trim();
      if (actual !== expected) {
        throw new Error(`Expected text "${expected}" but found "${actual}"`);
      }
      break;
    }
    case "assertVisible": {
      if (!params.selector) throw new Error("Missing required param: selector");
      const locator = page.locator(params.selector).first();
      await locator.waitFor({ state: "visible", timeout });
      break;
    }
    case "assertUrl": {
      if (!params.value) throw new Error("Missing required param: value");
      const currentUrl = page.url();
      if (currentUrl !== params.value) {
        throw new Error(`Expected URL "${params.value}" but found "${currentUrl}"`);
      }
      break;
    }
    case "screenshot":
      // handled separately via captureScreenshot for every step
      break;
    default:
      throw new Error(`Unsupported step type: ${type}`);
  }
}

export interface Executor {
  run(flow: TestFlow): Promise<RunResult>;
}

class PlaywrightExecutor implements Executor {
  async run(flow: TestFlow): Promise<RunResult> {
    const runId = uuidv4();
    const startedAt = new Date().toISOString();
    const stepResults: StepResult[] = [];

    let browser: Browser | undefined;
    let overallStatus: RunResult["status"] = "passed";
    let failed = false;

    try {
      browser = await chromium.launch();
      const page = await browser.newPage();

      for (const step of flow.steps) {
        const stepStart = Date.now();

        if (failed) {
          stepResults.push({
            stepId: step.id,
            type: step.type,
            status: "skipped",
            durationMs: 0,
          });
          continue;
        }

        try {
          await executeStep(page, step);
          const screenshotPath = await captureScreenshot(page, runId, step.id);
          stepResults.push({
            stepId: step.id,
            type: step.type,
            status: "passed",
            durationMs: Date.now() - stepStart,
            screenshotPath,
          });
        } catch (err) {
          let screenshotPath: string | undefined;
          try {
            screenshotPath = await captureScreenshot(page, runId, step.id);
          } catch {
            // page may be closed/unusable; ignore screenshot failure
          }
          stepResults.push({
            stepId: step.id,
            type: step.type,
            status: "failed",
            durationMs: Date.now() - stepStart,
            error: err instanceof Error ? err.message : String(err),
            screenshotPath,
          });
          failed = true;
          overallStatus = "failed";
        }
      }
    } finally {
      if (browser) await browser.close();
    }

    const finishedAt = new Date().toISOString();

    return {
      id: runId,
      flowId: flow.id,
      startedAt,
      finishedAt,
      status: overallStatus,
      steps: stepResults,
    };
  }
}

export const executor: Executor = new PlaywrightExecutor();
