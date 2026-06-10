import express from "express";
import cors from "cors";
import path from "path";
import "./db/database";
import { flowsRouter } from "./routes/flows";
import { runsRouter } from "./routes/runs";
import { selectorRouter } from "./routes/selector";

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.use(cors());
app.use(express.json());

app.use("/flows", flowsRouter);
app.use("/runs", runsRouter);
app.use("/", selectorRouter);
app.use("/screenshots", express.static(path.join(__dirname, "..", "screenshots")));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`EasyTest server listening on http://localhost:${PORT}`);
});
