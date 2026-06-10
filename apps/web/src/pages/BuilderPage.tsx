import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { StepType, TestFlow, TestStep } from "@easytest/shared";
import { api } from "../api";
import StepPalette from "../components/StepPalette";
import PropertyPanel from "../components/PropertyPanel";
import FlowCanvas from "../components/FlowCanvas";

export default function BuilderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [flow, setFlow] = useState<TestFlow | null>(null);
  const [steps, setSteps] = useState<TestStep[]>([]);
  const [name, setName] = useState("");
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api
      .getFlow(id)
      .then((f) => {
        setFlow(f);
        setSteps(f.steps);
        setName(f.name);
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, [id]);

  function handleAddStep(type: StepType) {
    const step: TestStep = { id: crypto.randomUUID(), type, params: {} };
    setSteps((prev) => [...prev, step]);
    setSelectedStepId(step.id);
  }

  function handleDeleteStep(stepId: string) {
    setSteps((prev) => prev.filter((s) => s.id !== stepId));
    if (selectedStepId === stepId) setSelectedStepId(null);
  }

  function handleMoveStep(stepId: string, direction: -1 | 1) {
    setSteps((prev) => {
      const index = prev.findIndex((s) => s.id === stepId);
      const newIndex = index + direction;
      if (index < 0 || newIndex < 0 || newIndex >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[newIndex]] = [next[newIndex], next[index]];
      return next;
    });
  }

  function handleParamsChange(stepId: string, params: Record<string, string>) {
    setSteps((prev) => prev.map((s) => (s.id === stepId ? { ...s, params } : s)));
  }

  async function handleSave() {
    if (!id) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await api.updateFlow(id, name, steps);
      setFlow(updated);
      setMessage("Saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleRun() {
    if (!id) return;
    setRunning(true);
    setError(null);
    setMessage(null);
    try {
      await api.updateFlow(id, name, steps);
      await api.runFlow(id);
      navigate(`/flows/${id}/results`);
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

  const selectedStep = steps.find((s) => s.id === selectedStepId) ?? null;

  return (
    <div className="builder-page">
      <div className="builder-toolbar">
        <button onClick={() => navigate("/")}>&larr; Back</button>
        <input
          type="text"
          className="flow-name-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="builder-toolbar-actions">
          {message && <span className="save-message">{message}</span>}
          {error && <span className="error-banner">{error}</span>}
          <button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </button>
          <button onClick={handleRun} disabled={running} className="primary">
            {running ? "Running..." : "Save & Run"}
          </button>
        </div>
      </div>
      <div className="builder-body">
        <StepPalette />
        <FlowCanvas
          steps={steps}
          selectedStepId={selectedStepId}
          onSelect={setSelectedStepId}
          onDelete={handleDeleteStep}
          onMove={handleMoveStep}
          onDropStep={handleAddStep}
        />
        <PropertyPanel step={selectedStep} onChange={handleParamsChange} />
      </div>
    </div>
  );
}
