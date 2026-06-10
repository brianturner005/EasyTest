export type StepType =
  | "navigate"
  | "click"
  | "fill"
  | "selectOption"
  | "hover"
  | "waitForSelector"
  | "assertText"
  | "assertVisible"
  | "assertUrl"
  | "screenshot";

export interface TestStep {
  id: string;
  type: StepType;
  params: Record<string, string>;
}

export interface TestFlow {
  id: string;
  name: string;
  steps: TestStep[];
  createdAt: string;
  updatedAt: string;
}

export type StepStatus = "passed" | "failed" | "skipped";

export interface StepResult {
  stepId: string;
  type: StepType;
  status: StepStatus;
  durationMs: number;
  error?: string;
  screenshotPath?: string;
}

export type RunStatus = "passed" | "failed";

export interface RunResult {
  id: string;
  flowId: string;
  startedAt: string;
  finishedAt: string;
  status: RunStatus;
  steps: StepResult[];
}

export interface TestSelectorRequest {
  url: string;
  selector: string;
}

export interface TestSelectorResponse {
  found: boolean;
  count: number;
  screenshot?: string;
  error?: string;
}
