import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import {
  Bold,
  Braces,
  Check,
  Code2,
  FileText,
  Frame,
  Heading2,
  Italic,
  List,
  ListChecks,
  Pencil,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { parseDsl, type DiagramDocument, type DiagramType } from '@drawx/shared-types';
import { Button } from '../atoms/Button';
const CodeEditor = lazy(() => import('../molecules/CodeEditor'));

interface Props {
  doc: DiagramDocument;
  dark: boolean;
  code: boolean;
  busy: boolean;
  fullWidth: boolean;
  onCode: (code: boolean) => void;
  onCompile: (dsl: string, type: DiagramType) => void;
  onNotes: (notes: string) => void;
  onFigure: (id: string) => void;
}

function validate(dsl: string) {
  let depth = 0;
  const lines = dsl.split('\n');
  for (const [i, line] of lines.entries()) {
    const text = line.trim();
    if (!text || text.startsWith('//') || text.startsWith('#')) continue;
    if (text.endsWith('{')) depth++;
    if (text === '}') depth--;
    if (depth < 0 || /[<>]$/.test(text) || text.split('[').length !== text.split(']').length)
      return 'Check line ' + (i + 1) + ' for a missing bracket or endpoint.';
  }
  return depth ? 'Close the last block with a } before applying.' : '';
}

export function DslNotesPane({
  doc,
  dark,
  code,
  busy,
  fullWidth,
  onCode,
  onCompile,
  onNotes,
  onFigure,
}: Props) {
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState(doc.dsl);
  const [type, setType] = useState(doc.type);
  const [source, setSource] = useState(doc.dsl);
  const input = useRef<HTMLTextAreaElement>(null);
  const prose = useRef<HTMLDivElement>(null);
  const dirty = draft !== source;
  useEffect(() => {
    if (!dirty || draft === doc.dsl) {
      setSource(doc.dsl);
      setDraft(doc.dsl);
    }
  }, [doc.dsl, dirty, draft]);
  useEffect(() => setType(doc.type), [doc.type]);
  const rendered = useMemo(
    () =>
      edit || code
        ? ''
        : DOMPurify.sanitize(marked.parse(doc.notes, { async: false }), {
            USE_PROFILES: { html: true },
            FORBID_TAGS: ['style', 'form', 'button', 'iframe'],
            FORBID_ATTR: ['style', 'autofocus', 'srcset'],
          }),
    [doc.notes, edit, code]
  );
  useEffect(() => {
    const controller = new AbortController();
    prose.current?.querySelectorAll<HTMLInputElement>('input[type=checkbox]').forEach((el, i) => {
      el.disabled = false;
      el.setAttribute('aria-label', el.parentElement?.textContent?.trim() || 'Task ' + i);
      el.addEventListener(
        'change',
        () => {
          let index = 0;
          onNotes(
            doc.notes.replace(/^(\s*[-*+] )\[[ xX]\]/gm, (s, p) =>
              index++ === i ? p + (el.checked ? '[x]' : '[ ]') : s
            )
          );
        },
        { signal: controller.signal }
      );
    });
    return () => controller.abort();
  }, [rendered, doc.notes, onNotes]);
  const preview = useDeferredValue(draft);
  const error = useMemo(() => (code ? validate(draft) : ''), [code, draft]);
  const stats = useMemo(
    () => (code && !error ? parseDsl(preview, type) : null),
    [code, preview, type, error]
  );
  function wrap(start: string, end = '', placeholder = '') {
    const el = input.current!;
    const a = el.selectionStart,
      b = el.selectionEnd;
    const text = el.value.slice(a, b) || placeholder;
    onNotes(el.value.slice(0, a) + start + text + end + el.value.slice(b));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + start.length, a + start.length + text.length);
    });
  }
  const apply = () => {
    if (!error && !busy) onCompile(draft, type);
  };
  return (
    <aside aria-label="Document editor" className="flex h-full min-w-0 flex-1 flex-col bg-panel">
      <div className="flex h-[54px] shrink-0 items-center justify-between gap-1 border-b border-stroke px-5 max-lg:px-3">
        <div className="flex h-full gap-5 max-lg:gap-3">
          {(
            [
              [false, FileText, 'Notes'],
              [true, Code2, 'Diagram code'],
            ] as const
          ).map(([isCode, Icon, label]) => (
            <button
              key={label}
              aria-pressed={code === isCode}
              onClick={() => onCode(isCode)}
              className={`flex items-center gap-2 border-b-2 pt-0.5 text-[13px] font-medium transition-colors ${code === isCode ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}
            >
              <Icon size={16} />
              {label}
              {isCode && dirty && ' •'}
            </button>
          ))}
        </div>
        {!code ? (
          <button className="control" onClick={() => setEdit(!edit)}>
            {edit ? <Check size={15} /> : <Pencil size={14} />}
            {edit ? 'Done' : 'Edit'}
          </button>
        ) : (
          <button
            className="control text-brand"
            title="Apply code (Ctrl Enter)"
            disabled={!!error || busy}
            onClick={apply}
          >
            <Play size={14} />
            {busy ? 'Running' : 'Apply'}
          </button>
        )}
      </div>
      {code ? (
        <div
          className="flex min-h-0 flex-1 flex-col"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              apply();
            }
          }}
        >
          <div className="flex items-center gap-2 border-b border-stroke px-3 py-2">
            <select
              className="field w-auto flex-1"
              aria-label="Diagram type"
              value={type}
              onChange={(e) => setType(e.target.value as DiagramType)}
            >
              <option value="architecture">Architecture</option>
              <option value="flowchart">Flowchart</option>
              <option value="sequence">Sequence</option>
              <option value="erd">Entity relationship</option>
            </select>
            <button
              title="Reset draft"
              aria-label="Reset draft"
              className="control"
              onClick={() => {
                setDraft(doc.dsl);
                setSource(doc.dsl);
                setType(doc.type);
              }}
            >
              <RotateCcw size={16} />
            </button>
            <button
              className="control"
              title="Back to notes"
              aria-label="Back to notes"
              onClick={() => onCode(false)}
            >
              <X size={16} />
            </button>
          </div>
          {source !== doc.dsl && dirty && (
            <p className="bg-amber-100 p-3 text-xs text-amber-950">
              The canvas changed. Reset to see it or apply to replace it.
            </p>
          )}
          <div className="min-h-0 flex-1 overflow-auto">
            <Suspense fallback={<p className="p-4">Loading editor…</p>}>
              <CodeEditor value={draft} dark={dark} onChange={setDraft} />
            </Suspense>
          </div>
          <div className="border-t border-stroke px-4 py-3 text-xs text-muted">
            {error ? (
              <span role="alert" className="text-red-500">
                {error}
              </span>
            ) : (
              <span>
                {stats?.nodes.length} nodes · {stats?.edges.length} connections ·{' '}
                {stats?.groups.length} groups
              </span>
            )}
            <details className="mt-2">
              <summary>Syntax guide</summary>
              <pre className="mt-2 overflow-auto rounded-lg bg-soft p-3">
                {type === 'erd'
                  ? 'Users {\n  id uuid pk\n}\nUsers.id > Orders.user_id'
                  : 'Client [icon: gen-client]\nBackend [color: blue] {\n  API [icon: gen-node]\n  DB [icon: db-postgres]\n}\nClient > API: HTTPS\nAPI --> DB: Write'}
              </pre>
            </details>
          </div>
        </div>
      ) : edit ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-0.5 border-b border-stroke px-3 py-1">
            {(
              [
                [Heading2, 'Heading', '## ', ''],
                [Bold, 'Bold', '**', '**'],
                [Italic, 'Italic', '_', '_'],
                [Braces, 'Code', '`', '`'],
                [List, 'List', '- ', ''],
                [ListChecks, 'Task', '- [ ] ', ''],
              ] as const
            ).map(([Icon, label, start, end]) => (
              <button
                key={label}
                className="control"
                title={label}
                aria-label={label}
                onClick={() => wrap(start, end, label)}
              >
                <Icon size={16} />
              </button>
            ))}
            {doc.groups.length > 0 && (
              <label title="Link figure" className="control relative">
                <Frame size={16} />
                <select
                  value=""
                  aria-label="Link figure"
                  className="absolute inset-0 w-full opacity-0"
                  onChange={(e) => {
                    const group = doc.groups.find((g) => g.id === e.target.value);
                    if (group) wrap('[', '](#figure-' + group.id + ')', group.label);
                  }}
                >
                  <option value="" disabled>
                    Link figure
                  </option>
                  {doc.groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <textarea
            autoFocus
            ref={input}
            className="mx-auto w-full max-w-3xl flex-1 resize-none p-6 text-[15px] leading-relaxed text-body outline-none"
            aria-label="Markdown notes"
            placeholder="Write notes in Markdown…"
            value={doc.notes}
            onChange={(e) => onNotes(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && ['b', 'i'].includes(e.key)) {
                e.preventDefault();
                const mark = e.key === 'b' ? '**' : '_';
                wrap(mark, mark);
              }
              if (e.key === 'Escape') setEdit(false);
            }}
          />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto" onDoubleClick={() => setEdit(true)}>
          {doc.notes ? (
            <div
              ref={prose}
              className={`drawx-prose mx-auto max-w-3xl px-[clamp(22px,2.55vw,46px)] py-8 max-lg:text-sm ${fullWidth ? 'md:py-14 md:text-base' : ''}`}
              onClick={(e) => {
                const link = (e.target as Element).closest('a')?.getAttribute('href');
                if (link?.startsWith('#figure-')) {
                  e.preventDefault();
                  onFigure(link.slice(8));
                }
              }}
              dangerouslySetInnerHTML={{ __html: rendered }}
            />
          ) : (
            <div className="p-7">
              <h1 className="mb-4 text-2xl font-semibold">{doc.title}</h1>
              <Button onClick={() => setEdit(true)}>
                <Pencil size={16} />
                Write notes
              </Button>
            </div>
          )}
        </div>
      )}
      {!code && (
        <footer className="flex h-10 shrink-0 items-center justify-between border-t border-stroke px-5 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <FileText size={13} />
            Markdown
          </span>
          <span>{doc.notes.match(/\S+/g)?.length ?? 0} words</span>
        </footer>
      )}
    </aside>
  );
}
