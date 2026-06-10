import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { RunResult, STEP_DEFINITIONS, TestFlow } from "@easytest/shared";
import { api } from "../api";

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  const [flow, setFlow] = useState<TestFlow | null>(null);
  const [runs, setRuns] = useState<RunResult[]>([]);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    if (!id) return;
    try {
      const [f, r] = await Promise.all([api.getFlow(id), api.listRuns(id)]);
      setFlow(f);
      setRuns(r);
      if (r.length > 0 && !selectedRunId) setSelectedRunId(r[0].id);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleRun() {
    if (!id) return;
    setRunning(true);
    setError(null);
    try {
      const result = await api.runFlow(id);
      const updatedRuns = await api.listRuns(id);
      setRuns(updatedRuns);
      setSelectedRunId(result.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  }

  if (!flow) {
    return (
      <div className="page">
        {error ? <div className="error-banner">{error}</div> : <p>Loading...</p>}
      </div>
    );
  }

  const selectedRun = runs.find((r) => r.id === selectedRunId) ?? null;

  return (
    <div className="page">
      <div className="results-header">
        <Link to="/">&larr; Back</Link>
        <h1>{flow.name}</h1>
        <div className="results-actions">
          <Link to={`/flows/${flow.id}/edit`}>Edit Flow</Link>
          <button onClick={handleRun} disabled={running} className="primary">
            {running ? "Running..." : "Run Now"}
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="results-body">
        <aside className="run-history">
          <h3>Run History</h3>
          {runs.length === 0 ? (
            <p className="empty-state">No runs yet.</p>
          ) : (
            <ul>
              {runs.map((run) => (
                <li
                  key={run.id}
                  className={`run-history-item ${run.id === selectedRunId ? "selected" : ""}`}
                  onClick={() => setSelectedRunId(run.id)}
                >
                  <span className={`status-badge ${run.status}`}>{run.status}</span>
                  <span>{new Date(run.startedAt).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="run-detail">
          {!selectedRun ? (
            <p className="empty-state">Run the flow to see results here.</p>
          ) : (
            <>
              <div className="run-summary">
                <span className={`status-badge ${selectedRun.status}`}>{selectedRun.status}</span>
                <span>Started {new Date(selectedRun.startedAt).toLocaleString()}</span>
                <span>
                  Duration{" "}
                  {formatDuration(
                    new Date(selectedRun.finishedAt).getTime() - new Date(selectedRun.startedAt).getTime()
                  )}
                </span>
              </div>
              <ol className="step-timeline">
                {selectedRun.steps.map((stepResult, i) => (
                  <li key={stepResult.stepId} className={`timeline-item ${stepResult.status}`}>
                    <div className="timeline-header">
                      <span className="step-node-index">{i + 1}</span>
                      <strong>{STEP_DEFINITIONS[stepResult.type]?.label ?? stepResult.type}</strong>
                      <span className={`status-badge ${stepResult.status}`}>{stepResult.status}</span>
                      <span className="timeline-duration">{formatDuration(stepResult.durationMs)}</span>
                    </div>
                    {stepResult.error && <div className="timeline-error">{stepResult.error}</div>}
                    {stepResult.screenshotPath && (
                      <img
                        className="timeline-screenshot"
                        src={`/screenshots/${stepResult.screenshotPath}`}
                        alt={`Screenshot after step ${i + 1}`}
                      />
                    )}
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
