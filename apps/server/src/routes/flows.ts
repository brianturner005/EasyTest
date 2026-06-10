import { Router } from "express";
import { TestStep } from "@easytest/shared";
import { createFlow, deleteFlow, getFlow, listFlows, updateFlow } from "../db/flowsRepo";
import { listRunsForFlow, saveRun } from "../db/runsRepo";
import { executor } from "../executor/executor";

export const flowsRouter = Router();

flowsRouter.get("/", (_req, res) => {
  res.json(listFlows());
});

flowsRouter.post("/", (req, res) => {
  const { name, steps } = req.body as { name?: string; steps?: TestStep[] };
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  const flow = createFlow(name, Array.isArray(steps) ? steps : []);
  res.status(201).json(flow);
});

flowsRouter.get("/:id", (req, res) => {
  const flow = getFlow(req.params.id);
  if (!flow) return res.status(404).json({ error: "Flow not found" });
  res.json(flow);
});

flowsRouter.put("/:id", (req, res) => {
  const { name, steps } = req.body as { name?: string; steps?: TestStep[] };
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "name is required" });
  }
  const flow = updateFlow(req.params.id, name, Array.isArray(steps) ? steps : []);
  if (!flow) return res.status(404).json({ error: "Flow not found" });
  res.json(flow);
});

flowsRouter.delete("/:id", (req, res) => {
  const ok = deleteFlow(req.params.id);
  if (!ok) return res.status(404).json({ error: "Flow not found" });
  res.status(204).end();
});

flowsRouter.post("/:id/run", async (req, res) => {
  const flow = getFlow(req.params.id);
  if (!flow) return res.status(404).json({ error: "Flow not found" });

  try {
    const result = await executor.run(flow);
    const saved = saveRun(result);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
  }
});

flowsRouter.get("/:id/runs", (req, res) => {
  const flow = getFlow(req.params.id);
  if (!flow) return res.status(404).json({ error: "Flow not found" });
  res.json(listRunsForFlow(req.params.id));
});
