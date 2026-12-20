import { Box, Frame, Maximize2, Sparkles, StickyNote } from 'lucide-react';
import { Button } from '../atoms/Button';

interface CanvasToolbarProps {
  onAddNode: () => void;
  onAddGroup: () => void;
  onAddNote: () => void;
  onAutoLayout: (direction: 'RIGHT' | 'DOWN') => void;
  onFitView: () => void;
}

export function CanvasToolbar({
  onAddNode,
  onAddGroup,
  onAddNote,
  onAutoLayout,
  onFitView,
}: CanvasToolbarProps) {
  return (
    <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-slate-700/90 bg-slate-900/95 p-1.5 shadow-2xl backdrop-blur">
      <Button variant="ghost" size="sm" onClick={onAddNode} title="Add Service Node">
        <Box className="h-3.5 w-3.5 text-sky-400" />
        <span>Node</span>
      </Button>
      <Button variant="ghost" size="sm" onClick={onAddGroup} title="Add Group Container">
        <Frame className="h-3.5 w-3.5 text-emerald-400" />
        <span>Group</span>
      </Button>
      <Button variant="ghost" size="sm" onClick={onAddNote} title="Add Sticky Note">
        <StickyNote className="h-3.5 w-3.5 text-amber-400" />
        <span>Note</span>
      </Button>

      <div className="mx-1 h-4 w-px bg-slate-700" />

      <Button variant="ghost" size="sm" onClick={() => onAutoLayout('RIGHT')} title="Horizontal Layout">
        <Sparkles className="h-3.5 w-3.5 text-sky-400" />
        <span>LR</span>
      </Button>
      <Button variant="ghost" size="sm" onClick={() => onAutoLayout('DOWN')} title="Vertical Layout">
        <Sparkles className="h-3.5 w-3.5 text-sky-400" />
        <span>TD</span>
      </Button>
      <Button variant="ghost" size="sm" onClick={onFitView} title="Fit Canvas">
        <Maximize2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
