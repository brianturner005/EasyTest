import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TestFlow } from "@easytest/shared";
import { api } from "../api";

export default function FlowListPage() {
  const [flows, setFlows] = useState<TestFlow[]>([]);
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function refresh() {
    try {
      setFlows(await api.listFlows());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const flow = await api.createFlow(newName.trim());
      setNewName("");
      navigate(`/flows/${flow.id}/edit`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  async function handleRename(flow: TestFlow) {
    const name = window.prompt("Rename flow", flow.name);
    if (!name || name === flow.name) return;
    try {
      await api.updateFlow(flow.id, name, flow.steps);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  async function handleDelete(flow: TestFlow) {
    if (!window.confirm(`Delete "${flow.name}"? This cannot be undone.`)) return;
    try {
      await api.deleteFlow(flow.id);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <div className="page">
      <h1>Test Flows</h1>
      {error && <div className="error-banner">{error}</div>}

      <form className="create-flow-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="New test flow name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type="submit">Create Flow</button>
      </form>

      {flows.length === 0 ? (
        <p className="empty-state">No test flows yet. Create one to get started.</p>
      ) : (
        <ul className="flow-list">
          {flows.map((flow) => (
            <li key={flow.id} className="flow-list-item">
              <div className="flow-info">
                <span className="flow-name">{flow.name}</span>
                <span className="flow-meta">{flow.steps.length} step(s)</span>
              </div>
              <div className="flow-actions">
                <Link to={`/flows/${flow.id}/edit`}>Edit</Link>
                <Link to={`/flows/${flow.id}/results`}>Results</Link>
                <button onClick={() => handleRename(flow)}>Rename</button>
                <button onClick={() => handleDelete(flow)} className="danger">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
