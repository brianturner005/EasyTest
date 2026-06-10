import { Handle, Position } from "@xyflow/react";
import { STEP_DEFINITIONS, TestStep } from "@easytest/shared";

export interface StepNodeData {
  step: TestStep;
  index: number;
  total: number;
  selected: boolean;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  [key: string]: unknown;
}

export default function StepNode({ data }: { data: StepNodeData }) {
  const { step, index, total, selected, onSelect, onDelete, onMove } = data;
  const def = STEP_DEFINITIONS[step.type];
  const summary = def.fields
    .map((field) => step.params[field.key])
    .filter(Boolean)
    .join(" → ");

  return (
    <div
      className={`step-node${selected ? " step-node-selected" : ""}`}
      onClick={() => onSelect(step.id)}
    >
      <Handle type="target" position={Position.Top} />
      <div className="step-node-header">
        <span className="step-node-index">{index + 1}</span>
        <strong>{def.label}</strong>
      </div>
      {summary && <div className="step-node-summary">{summary}</div>}
      <div className="step-node-actions">
        <button
          disabled={index === 0}
          onClick={(e) => {
            e.stopPropagation();
            onMove(step.id, -1);
          }}
          title="Move up"
        >
          ↑
        </button>
        <button
          disabled={index === total - 1}
          onClick={(e) => {
            e.stopPropagation();
            onMove(step.id, 1);
          }}
          title="Move down"
        >
          ↓
        </button>
        <button
          className="danger"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(step.id);
          }}
          title="Delete step"
        >
          ✕
        </button>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
