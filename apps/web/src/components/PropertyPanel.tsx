import { useState } from "react";
import { STEP_DEFINITIONS, TestStep } from "@easytest/shared";
import { api } from "../api";

interface PropertyPanelProps {
  step: TestStep | null;
  onChange: (id: string, params: Record<string, string>) => void;
}

export default function PropertyPanel({ step, onChange }: PropertyPanelProps) {
  const [testUrl, setTestUrl] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    found: boolean;
    count: number;
    screenshot?: string;
    error?: string;
  } | null>(null);

  if (!step) {
    return (
      <aside className="property-panel">
        <h3>Properties</h3>
        <p className="palette-hint">Select a step to edit its properties.</p>
      </aside>
    );
  }

  const def = STEP_DEFINITIONS[step.type];

  function handleFieldChange(key: string, value: string) {
    if (!step) return;
    onChange(step.id, { ...step.params, [key]: value });
  }

  async function handleTestSelector() {
    if (!step) return;
    const selector = step.params.selector;
    if (!selector || !testUrl) return;
    setTesting(true);
    setTestResult(null);
    try {
      const result = await api.testSelector({ url: testUrl, selector });
      setTestResult(result);
    } catch (err) {
      setTestResult({ found: false, count: 0, error: err instanceof Error ? err.message : String(err) });
    } finally {
      setTesting(false);
    }
  }

  const hasSelectorField = def.fields.some((f) => f.key === "selector");

  return (
    <aside className="property-panel">
      <h3>{def.label}</h3>
      <p className="palette-hint">{def.description}</p>

      {def.fields.length === 0 && <p className="empty-state">This step has no parameters.</p>}

      {def.fields.map((field) => (
        <label key={field.key} className="property-field">
          <span>
            {field.label}
            {field.required && <span className="required">*</span>}
          </span>
          <input
            type="text"
            value={step.params[field.key] ?? ""}
            placeholder={field.placeholder}
            onChange={(e) => handleFieldChange(field.key, e.target.value)}
          />
        </label>
      ))}

      {hasSelectorField && (
        <div className="selector-tester">
          <h4>Test Selector</h4>
          <label className="property-field">
            <span>Page URL</span>
            <input
              type="text"
              placeholder="https://example.com"
              value={testUrl}
              onChange={(e) => setTestUrl(e.target.value)}
            />
          </label>
          <button
            type="button"
            disabled={testing || !testUrl || !step.params.selector}
            onClick={handleTestSelector}
          >
            {testing ? "Testing..." : "Test Selector"}
          </button>
          {testResult && (
            <div className={`selector-result ${testResult.found ? "ok" : "fail"}`}>
              {testResult.error ? (
                <p>Error: {testResult.error}</p>
              ) : (
                <>
                  <p>
                    {testResult.found
                      ? `Found ${testResult.count} matching element(s)`
                      : "No matching elements found"}
                  </p>
                  {testResult.screenshot && <img src={testResult.screenshot} alt="Selector preview" />}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
