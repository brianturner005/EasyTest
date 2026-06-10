import { v4 as uuidv4 } from "uuid";
import { TestFlow, TestStep } from "@easytest/shared";
import { db } from "./database";

interface FlowRow {
  id: string;
  name: string;
  steps: string;
  createdAt: string;
  updatedAt: string;
}

function rowToFlow(row: FlowRow): TestFlow {
  return {
    id: row.id,
    name: row.name,
    steps: JSON.parse(row.steps) as TestStep[],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function listFlows(): TestFlow[] {
  const rows = db.prepare("SELECT * FROM flows ORDER BY updatedAt DESC").all() as FlowRow[];
  return rows.map(rowToFlow);
}

export function getFlow(id: string): TestFlow | undefined {
  const row = db.prepare("SELECT * FROM flows WHERE id = ?").get(id) as FlowRow | undefined;
  return row ? rowToFlow(row) : undefined;
}

export function createFlow(name: string, steps: TestStep[] = []): TestFlow {
  const now = new Date().toISOString();
  const flow: TestFlow = { id: uuidv4(), name, steps, createdAt: now, updatedAt: now };
  db.prepare(
    "INSERT INTO flows (id, name, steps, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)"
  ).run(flow.id, flow.name, JSON.stringify(flow.steps), flow.createdAt, flow.updatedAt);
  return flow;
}

export function updateFlow(id: string, name: string, steps: TestStep[]): TestFlow | undefined {
  const existing = getFlow(id);
  if (!existing) return undefined;
  const updatedAt = new Date().toISOString();
  db.prepare("UPDATE flows SET name = ?, steps = ?, updatedAt = ? WHERE id = ?").run(
    name,
    JSON.stringify(steps),
    updatedAt,
    id
  );
  return { ...existing, name, steps, updatedAt };
}

export function deleteFlow(id: string): boolean {
  const result = db.prepare("DELETE FROM flows WHERE id = ?").run(id);
  return result.changes > 0;
}
