import { useState } from 'react';
import { ChevronDown, Code2, Download, FileCode, FileText, Image } from 'lucide-react';
import { Button } from '../atoms/Button';
import { useDismiss } from '../atoms/Popup';

const choices = [
  ['png', 'PNG image', 'png', Image],
  ['svg', 'SVG image', 'svg', Image],
  ['mermaid', 'Mermaid', 'mmd', Code2],
  ['dsl', 'Diagram code', 'eraser', FileCode],
  ['markdown', 'Markdown', 'md', FileText],
  ['json', 'DrawX file', 'json', FileCode],
] as const;
export type ExportChoice = (typeof choices)[number][0];

export function ExportMenu({
  onExport,
  hasCanvas,
}: {
  onExport: (format: ExportChoice) => void;
  hasCanvas: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(() => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <Button
        aria-label="Export"
        title="Export"
        aria-expanded={open}
        className="max-sm:border-0 max-sm:px-1.5 max-sm:shadow-none"
        onClick={() => setOpen(!open)}
      >
        <Download size={16} />
        <span className="hidden sm:block">Export</span>
        <ChevronDown className="hidden sm:block" size={14} />
      </Button>
      {open && (
        <div className="menu absolute top-11 right-0 w-52">
          {choices.map(([format, title, ext, Icon]) => (
            <button
              className="row"
              key={format}
              disabled={!hasCanvas && (format === 'png' || format === 'svg')}
              onClick={() => {
                setOpen(false);
                onExport(format);
              }}
            >
              <Icon size={15} />
              {title}
              <span className="ml-auto font-mono text-xs text-muted">.{ext}</span>
            </button>
          ))}
          {!hasCanvas && <p className="hint px-2 py-1">Show canvas to export images</p>}
        </div>
      )}
    </div>
  );
}
