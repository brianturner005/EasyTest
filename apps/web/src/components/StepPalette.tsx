import { STEP_DEFINITIONS, STEP_TYPES, StepType } from "@easytest/shared";

export default function StepPalette() {
  function handleDragStart(e: React.DragEvent, type: StepType) {
    e.dataTransfer.setData("application/easytest-step", type);
    e.dataTransfer.effectAllowed = "copy";
  }

  return (
    <aside className="step-palette">
      <h3>Steps</h3>
      <p className="palette-hint">Drag a step onto the canvas</p>
      {STEP_TYPES.map((type) => {
        const def = STEP_DEFINITIONS[type];
        return (
          <div
            key={type}
            className="palette-item"
            draggable
            onDragStart={(e) => handleDragStart(e, type)}
          >
            <strong>{def.label}</strong>
            <span>{def.description}</span>
          </div>
        );
      })}
    </aside>
  );
}
