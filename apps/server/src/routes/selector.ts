import { Router } from "express";
import { TestSelectorRequest } from "@easytest/shared";
import { testSelector } from "../executor/selectorTester";

export const selectorRouter = Router();

selectorRouter.post("/test-selector", async (req, res) => {
  const { url, selector } = req.body as TestSelectorRequest;
  if (!url || !selector) {
    return res.status(400).json({ error: "url and selector are required" });
  }
  const result = await testSelector({ url, selector });
  res.json(result);
});
