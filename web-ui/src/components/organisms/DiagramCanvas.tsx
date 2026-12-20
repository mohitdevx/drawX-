import { ReactFlow, Background, Controls, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

export function DiagramCanvas() {
  return (
    <div className="h-full w-full bg-slate-950">
      <ReactFlow nodes={[]} edges={[]} fitView>
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
