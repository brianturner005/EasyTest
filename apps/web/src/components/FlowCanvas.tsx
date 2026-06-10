import { useMemo } from "react";
import { Background, Controls, Edge, Node, ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { StepType, TestStep } from "@easytest/shared";
import StepNode, { StepNodeData } from "./StepNode";

const nodeTypes = { step: StepNode };

interface FlowCanvasProps {
  steps: TestStep[];
  selectedStepId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: -1 | 1) => void;
  onDropStep: (type: StepType) => void;
}

export default function FlowCanvas({
  steps,
  selectedStepId,
  onSelect,
  onDelete,
  onMove,
  onDropStep,
}: FlowCanvasProps) {
  const nodes: Node<StepNodeData>[] = useMemo(
    () =>
      steps.map((step, index) => ({
        id: step.id,
        type: "step",
        position: { x: 100, y: index * 140 },
        data: {
          step,
          index,
          total: steps.length,
          selected: step.id === selectedStepId,
          onSelect,
          onDelete,
          onMove,
        },
      })),
    [steps, selectedStepId, onSelect, onDelete, onMove]
  );

  const edges: Edge[] = useMemo(
    () =>
      steps.slice(1).map((step, i) => ({
        id: `${steps[i].id}-${step.id}`,
        source: steps[i].id,
        target: step.id,
      })),
    [steps]
  );

  function handleDragOver(e: React.DragEvent) {
    if (e.dataTransfer.types.includes("application/easytest-step")) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    }
  }

  function handleDrop(e: React.DragEvent) {
    const type = e.dataTransfer.getData("application/easytest-step") as StepType;
    if (!type) return;
    e.preventDefault();
    onDropStep(type);
  }

  return (
    <div className="flow-canvas" onDragOver={handleDragOver} onDrop={handleDrop}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        nodesDraggable={false}
        edgesFocusable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background />
        <Controls showInteractive={false} />
      </ReactFlow>
      {steps.length === 0 && (
        <div className="canvas-empty-hint">Drag steps from the palette to build your test</div>
      )}
    </div>
  );
}
