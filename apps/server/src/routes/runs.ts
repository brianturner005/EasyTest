import { Router } from "express";
import { listRunsForFlow } from "../db/runsRepo";
import { getFlow } from "../db/flowsRepo";

export const runsRouter = Router();

runsRouter.get("/:flowId", (req, res) => {
  const flow = getFlow(req.params.flowId);
  if (!flow) return res.status(404).json({ error: "Flow not found" });
  res.json(listRunsForFlow(req.params.flowId));
});
