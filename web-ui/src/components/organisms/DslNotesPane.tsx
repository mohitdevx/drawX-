import { useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { marked } from 'marked';
import { Code2, Eye, FileText, Play } from 'lucide-react';
import { parseDsl } from '@drawx/shared-types';
import { Button } from '../atoms/Button';

interface DslNotesPaneProps {
  dsl: string;
  notes: string;
  fullWidth?: boolean;
  onCompileDsl: (dsl: string) => void;
  onUpdateNotes: (notes: string) => void;
}

export function DslNotesPane({
  dsl,
  notes,
  fullWidth = false,
  onCompileDsl,
  onUpdateNotes,
}: DslNotesPaneProps) {
  const [tab, setTab] = useState<'dsl' | 'notes'>(fullWidth ? 'notes' : 'dsl');
  const [notesView, setNotesView] = useState<'edit' | 'preview'>('preview');
  const [draftDsl, setDraftDsl] = useState(dsl);

  useEffect(() => {
    setDraftDsl(dsl);
  }, [dsl]);

  const liveStats = useMemo(() => {
    const parsed = parseDsl(draftDsl);
    return {
      nodes: parsed.nodes.length,
      edges: parsed.edges.length,
      groups: parsed.groups.length,
    };
  }, [draftDsl]);

  const renderedHtml = useMemo(() => marked.parse(notes || '_No notes yet._'), [notes]);

  const insertSnippet = (snippet: string) => {
    const updated = draftDsl.trim() ? `${draftDsl.trim()}\n${snippet}` : snippet;
    setDraftDsl(updated);
    onCompileDsl(updated);
  };

  return (
    <aside
      className={`flex shrink-0 flex-col border-l border-slate-800 bg-slate-900/95 ${
        fullWidth ? 'flex-1' : 'w-[420px]'
      }`}
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-2">
        <div className="flex">
          <button
            onClick={() => setTab('dsl')}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium cursor-pointer ${
              tab === 'dsl'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Diagram as Code</span>
          </button>
          <button
            onClick={() => setTab('notes')}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-medium cursor-pointer ${
              tab === 'notes'
                ? 'border-sky-400 text-sky-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Design Doc</span>
          </button>
        </div>

        {tab === 'dsl' ? (
          <Button variant="primary" size="sm" onClick={() => onCompileDsl(draftDsl)}>
            <Play className="h-3 w-3" />
            <span>Render</span>
          </Button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setNotesView('edit')}
              className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                notesView === 'edit' ? 'bg-slate-800 text-sky-400' : 'text-slate-400'
              }`}
            >
              Edit
            </button>
            <button
              onClick={() => setNotesView('preview')}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                notesView === 'preview' ? 'bg-slate-800 text-sky-400' : 'text-slate-400'
              }`}
            >
              <Eye className="h-3 w-3" />
              Preview
            </button>
          </div>
        )}
      </div>

      {tab === 'dsl' ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-950/60 px-3 py-1.5 text-[11px] text-slate-400">
            <span>
              {liveStats.nodes} nodes · {liveStats.edges} edges · {liveStats.groups} groups
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={() =>
                  insertSnippet(
                    'Cluster [color: blue] {\n  Worker [icon: k8s-pod]\n  Queue [icon: msg-kafka]\n}'
                  )
                }
                className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                + Group
              </button>
              <button
                onClick={() =>
                  insertSnippet('API [icon: aws-api-gateway] > Cache [icon: db-redis], DB [icon: db-postgres]')
                }
                className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                + Branch
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-[#282c34]">
            <CodeMirror
              value={draftDsl}
              height="100%"
              theme={oneDark}
              extensions={[markdown()]}
              onChange={(val) => setDraftDsl(val)}
              basicSetup={{
                lineNumbers: true,
                highlightActiveLine: true,
                foldGutter: true,
              }}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden">
          {notesView === 'edit' ? (
            <div className="flex-1 overflow-auto bg-[#282c34]">
              <CodeMirror
                value={notes}
                height="100%"
                theme={oneDark}
                extensions={[markdown()]}
                onChange={(val) => onUpdateNotes(val)}
              />
            </div>
          ) : (
            <div
              className="drawx-prose flex-1 overflow-y-auto bg-slate-950 p-5 text-slate-200"
              dangerouslySetInnerHTML={{ __html: renderedHtml as string }}
            />
          )}
        </div>
      )}
    </aside>
  );
}
