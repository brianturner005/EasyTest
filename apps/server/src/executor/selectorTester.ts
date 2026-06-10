import { chromium } from "playwright";
import { TestSelectorRequest, TestSelectorResponse } from "@easytest/shared";

export async function testSelector(req: TestSelectorRequest): Promise<TestSelectorResponse> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(req.url, { timeout: 10000 });
    const locator = page.locator(req.selector);
    const count = await locator.count();

    let screenshot: string | undefined;
    if (count > 0) {
      try {
        const buffer = await locator.first().screenshot({ timeout: 5000 });
        screenshot = `data:image/png;base64,${buffer.toString("base64")}`;
      } catch {
        // element may not be visible/screenshot-able; ignore
      }
    }

    return { found: count > 0, count, screenshot };
  } catch (err) {
    return { found: false, count: 0, error: err instanceof Error ? err.message : String(err) };
  } finally {
    await browser.close();
  }
}
