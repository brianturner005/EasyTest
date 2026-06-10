import { test } from "node:test";
import assert from "node:assert/strict";
import path from "path";
import { pathToFileURL } from "url";
import { TestFlow } from "@easytest/shared";
import { executor } from "./executor";

const fixtureUrl = pathToFileURL(
  path.join(__dirname, "..", "..", "fixtures", "form.html")
).toString();

function flow(steps: TestFlow["steps"]): TestFlow {
  return {
    id: "test-flow",
    name: "Executor Test Flow",
    steps,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

test("executes a full flow covering every step type", async () => {
  const result = await executor.run(
    flow([
      { id: "1", type: "navigate", params: { url: fixtureUrl } },
      { id: "2", type: "assertVisible", params: { selector: "#heading" } },
      { id: "3", type: "fill", params: { selector: "#username", value: "alice" } },
      { id: "4", type: "selectOption", params: { selector: "#country", value: "us" } },
      { id: "5", type: "hover", params: { selector: "#submit-button" } },
      { id: "6", type: "click", params: { selector: "#submit-button" } },
      { id: "7", type: "waitForSelector", params: { selector: "#success-message" } },
      { id: "8", type: "assertText", params: { selector: "#success-message", value: "Success" } },
      { id: "9", type: "assertUrl", params: { value: fixtureUrl } },
      { id: "10", type: "screenshot", params: {} },
    ])
  );

  assert.equal(result.status, "passed");
  assert.equal(result.steps.length, 10);
  for (const step of result.steps) {
    assert.equal(step.status, "passed");
    assert.ok(step.screenshotPath);
  }
});

test("stops and skips remaining steps when an assertion fails", async () => {
  const result = await executor.run(
    flow([
      { id: "1", type: "navigate", params: { url: fixtureUrl } },
      { id: "2", type: "assertText", params: { selector: "#heading", value: "Wrong Text" } },
      { id: "3", type: "click", params: { selector: "#submit-button" } },
    ])
  );

  assert.equal(result.status, "failed");
  assert.equal(result.steps[0].status, "passed");
  assert.equal(result.steps[1].status, "failed");
  assert.ok(result.steps[1].error);
  assert.equal(result.steps[2].status, "skipped");
});
