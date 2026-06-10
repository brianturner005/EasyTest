import { v4 as uuidv4 } from "uuid";
import { RunResult, StepResult } from "@easytest/shared";
import { db } from "./database";

interface RunRow {
  id: string;
  flowId: string;
  startedAt: string;
  finishedAt: string;
  status: string;
  steps: string;
}

function rowToRun(row: RunRow): RunResult {
  return {
    id: row.id,
    flowId: row.flowId,
    startedAt: row.startedAt,
    finishedAt: row.finishedAt,
    status: row.status as RunResult["status"],
    steps: JSON.parse(row.steps) as StepResult[],
  };
}

export function saveRun(run: Omit<RunResult, "id">): RunResult {
  const id = uuidv4();
  db.prepare(
    "INSERT INTO runs (id, flowId, startedAt, finishedAt, status, steps) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, run.flowId, run.startedAt, run.finishedAt, run.status, JSON.stringify(run.steps));
  return { ...run, id };
}

export function listRunsForFlow(flowId: string): RunResult[] {
  const rows = db
    .prepare("SELECT * FROM runs WHERE flowId = ? ORDER BY startedAt DESC")
    .all(flowId) as RunRow[];
  return rows.map(rowToRun);
}

export function getRun(id: string): RunResult | undefined {
  const row = db.prepare("SELECT * FROM runs WHERE id = ?").get(id) as RunRow | undefined;
  return row ? rowToRun(row) : undefined;
}
