import { useRef, useState, useEffect } from 'react';
import { FilePlus2, Files, FolderInput, Trash2, Upload, Workflow } from 'lucide-react';
import {
  DIAGRAM_TEMPLATES,
  parseDsl,
  createDocumentFromTemplate,
  type DiagramDocument,
} from '@drawx/shared-types';
import { historyFor, type useDiagramSync } from '../../hooks/useDiagramSync';
import { layout } from '../../hooks/layout';
import { Button } from '../atoms/Button';
import { Popup } from '../atoms/Popup';
import { SearchBar } from '../molecules/SearchBar';

type Props = { sync: ReturnType<typeof useDiagramSync>; close: () => void };
export function FileExplorerDrawer({ sync, close }: Props) {
  const [query, search] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { refresh } = sync;
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const matches = (name: string) => name.toLowerCase().includes(query.toLowerCase());
  async function create(source: string | DiagramDocument) {
    setCreating(true);
    try {
      await sync.createDiagram(source);
      close();
    } catch {
      setError('Could not create this diagram. Check its structure.');
    } finally {
      setCreating(false);
    }
  }
  async function importFile(file: File) {
    try {
      const text = await file.text();
      const title = file.name.replace(/\.[^.]+$/, '');
      if (file.name.endsWith('.json')) {
        const { ImportedDocumentSchema } = await import('@drawx/shared-types/validate');
        const doc = ImportedDocumentSchema.parse(JSON.parse(text));
        await create(doc);
      } else {
        const markdown = file.name.endsWith('.md');
        const dsl = markdown ? '' : text;
        await create(
          await layout({
            ...createDocumentFromTemplate('import'),
            title,
            dsl,
            notes: markdown ? text : '',
            ...parseDsl(dsl),
          })
        );
      }
    } catch {
      setError('Select a valid DrawX JSON, Markdown, or diagram code file.');
    }
  }
  return (
    <Popup title="Workspace files" onClose={close}>
      <div className="mb-4 flex flex-wrap gap-2">
        <Button variant="primary" disabled={creating} onClick={() => void create('blank')}>
          <FilePlus2 size={16} />
          New file
        </Button>
        <Button onClick={() => input.current?.click()}>
          <Upload size={16} />
          Import
        </Button>
        <input
          type="file"
          accept=".json,.eraser,.md,.txt"
          className="hidden"
          ref={input}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void importFile(file);
            e.target.value = '';
          }}
        />
      </div>
      <SearchBar
        value={query}
        onChange={search}
        placeholder="Search files, folders and templates"
      />
      {error && (
        <p role="alert" className="mt-2 text-red-500">
          {error}
        </p>
      )}
      <div className="mt-3 max-h-[30vh] overflow-y-auto">
        {sync.diagrams
          .filter((d) => matches((d.folder ?? '') + d.title))
          .map((d) => (
            <div
              key={d.id}
              className={`flex items-center rounded-lg px-2 py-1.5 ${sync.doc.id === d.id ? 'bg-tint text-brand' : 'hover:bg-soft'}`}
            >
              <button
                onClick={() => {
                  sync.select(d);
                  close();
                }}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <Files size={17} />
                <span className="truncate text-sm font-medium">
                  {d.folder && <span className="text-muted">{d.folder} / </span>}
                  {d.title}
                  <span className="mt-0.5 block text-xs font-normal text-muted">
                    {d.nodes.length} nodes · {d.type}
                  </span>
                </span>
              </button>
              {d.id === sync.doc.id && (
                <button
                  className="control"
                  title="Move to folder"
                  aria-label="Move to folder"
                  onClick={() => {
                    const folder = prompt(
                      'Folder name (leave empty for workspace)',
                      d.folder ?? ''
                    );
                    if (folder !== null) sync.commitChange({ ...d, folder: folder.trim() });
                  }}
                >
                  <FolderInput size={16} />
                </button>
              )}
              {sync.diagrams.length > 1 && (
                <button
                  className="control hover:text-red-600"
                  title="Delete file"
                  aria-label={'Delete ' + d.title}
                  onClick={() => {
                    if (confirm('Delete “' + d.title + '” and its history?'))
                      void sync
                        .deleteDiagram(d.id)
                        .catch(() => setError('Could not delete this file.'));
                  }}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
      </div>
      <h3 className="mt-4 mb-2 border-t border-stroke pt-4 font-semibold">Templates</h3>
      {DIAGRAM_TEMPLATES.filter((t) => matches(t.title + t.type)).map((t) => (
        <button key={t.id} disabled={creating} className="row" onClick={() => void create(t.id)}>
          <Workflow size={18} className="text-brand" />
          <span className="font-medium">
            {t.title}
            <span className="mt-0.5 block text-xs font-normal text-muted">{t.description}</span>
          </span>
        </button>
      ))}
    </Popup>
  );
}

export function VersionHistory({ sync, close }: Props) {
  const [versions, setVersions] = useState<DiagramDocument[]>([]);
  useEffect(() => {
    void historyFor(sync.doc.id).then(setVersions);
  }, [sync.doc.id]);
  return (
    <Popup title="Version history" onClose={close}>
      <p className="mb-3 text-muted">
        Up to 15 recent snapshots on this device. A restore can be undone.
      </p>
      {!versions.length && <p>There are no earlier versions yet.</p>}
      {versions.map((v) => (
        <details key={v.updatedAt} className="border-t border-stroke py-3 text-sm">
          <summary>
            {new Date(v.updatedAt).toLocaleString()} · {v.nodes.length} nodes
          </summary>
          <pre className="my-3 max-h-52 overflow-auto rounded-lg bg-soft p-3 text-xs">
            {v.title}
            {'\n\n'}
            {v.dsl}
            {'\n\n'}
            {v.notes}
          </pre>
          <Button
            onClick={() => {
              sync.commitChange(v);
              close();
            }}
          >
            Restore
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              void sync.createDiagram({ ...v, title: v.title + ' copy' });
              close();
            }}
          >
            Duplicate
          </Button>
        </details>
      ))}
    </Popup>
  );
}
