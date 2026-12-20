import { useEffect, useRef, useState } from 'react';
import { LoaderCircle, Sparkles } from 'lucide-react';
import {
  createDocumentFromTemplate,
  parseDsl,
  type DiagramDocument,
  type DiagramType,
} from '@drawx/shared-types';
import { Popup } from '../atoms/Popup';
import { Button } from '../atoms/Button';
import { layout } from '../../hooks/layout';

const local = 'http://127.0.0.1:11434/api';
const system = `You design small, clear system diagrams. Return a JSON object with strings title, notes, and dsl. Write brief Markdown notes. Output only DrawX syntax inside the dsl string, with real newlines. Never use Mermaid. Use a unique short name per node. One declaration or relationship per line. No layout directives.
Architecture example:
Browser [icon: gen-client]
API [icon: gen-node]
DB [icon: db-postgres]
Browser > API: HTTPS
API > DB: SQL
Icons include gen-user, gen-server, gen-mobile, gen-react, gen-python, net-gateway, net-lb, net-cdn, db-redis, db-mongo, msg-kafka, docker, k8s-pod, aws-ec2, aws-lambda, aws-s3. For a flowchart use Start [shape: oval] and Valid [shape: diamond] with separate edges Valid > Success: Yes and Valid > Fail: No. For a sequence use one message per line, Client > Server: request and Server --> Client: response. For entity relationships declare tables with multiline braces, one field per line like id uuid pk. Connect tables using Users.id > Orders.user_id. Do not use braces for other types.`;
const format = {
  type: 'object',
  properties: { title: { type: 'string' }, notes: { type: 'string' }, dsl: { type: 'string' } },
  required: ['title', 'notes', 'dsl'],
};
type Model = { name: string; capabilities?: string[] };
type Result = { title: string; notes: string; dsl: string };

interface Props {
  doc: DiagramDocument;
  close: () => void;
  create: (doc: DiagramDocument) => Promise<void>;
  apply: (dsl: string, type: DiagramType) => Promise<boolean>;
}
export function GenerateDiagram({ doc, create, apply, close }: Props) {
  const [models, setModels] = useState<Model[]>([]);
  const [model, setModel] = useState('');
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState(doc.type);
  const [edit, setEdit] = useState(false);
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const job = useRef<AbortController | null>(null);
  const startVersion = useRef(doc.updatedAt);
  useEffect(() => {
    const controller = new AbortController();
    fetch(local + '/tags', { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        const list = data.models.filter(
          (m: Model) => !m.capabilities || m.capabilities.includes('completion')
        );
        if (!list.length) throw new Error();
        setModels(list);
        setModel(list[0].name);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError('Start Ollama with a local text model on port 11434 and reopen this dialog.');
      });
    return () => {
      controller.abort();
      job.current?.abort();
    };
  }, []);
  async function generate() {
    setBusy(true);
    setError('');
    job.current = new AbortController();
    try {
      const response = await fetch(local + '/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: job.current.signal,
        body: JSON.stringify({
          model,
          format,
          stream: false,
          options: { temperature: 0.15, num_predict: 1400 },
          messages: [
            { role: 'system', content: system },
            {
              role: 'user',
              content:
                'Diagram type: ' +
                type +
                '\n' +
                (edit ? 'Revise this diagram:\n' + doc.dsl + '\n' : '') +
                prompt,
            },
          ],
        }),
      });
      if (!response.ok) throw new Error();
      const output = JSON.parse((await response.json()).message.content) as Result;
      if (!output.dsl?.trim()) throw new Error();
      setResult({
        ...output,
        dsl: output.dsl.replace(/^\x60{3}.*\n|\x60{3}$/g, '').replaceAll('\\n', '\n'),
      });
    } catch {
      if (!job.current.signal.aborted)
        setError(
          'The model could not produce a diagram. Try a simpler prompt or a different model.'
        );
    } finally {
      setBusy(false);
    }
  }
  async function accept() {
    if (!result) return;
    setBusy(true);
    try {
      if (edit) {
        if (doc.updatedAt !== startVersion.current) {
          setError('The file changed. Generate again from the latest version.');
          return;
        }
        if (!(await apply(result.dsl, type))) {
          setError('Check the diagram code before applying.');
          return;
        }
      } else {
        const base = createDocumentFromTemplate('generated');
        const title = result.title.trim() || 'Generated diagram';
        await create(
          await layout({
            ...base,
            ...parseDsl(result.dsl, type),
            type,
            title,
            notes: '# ' + title + '\n\n' + result.notes,
            dsl: result.dsl,
          })
        );
      }
      close();
    } catch {
      setError('Check the diagram code and try again.');
    } finally {
      setBusy(false);
    }
  }
  const graph = result && parseDsl(result.dsl, type);
  return (
    <Popup title="Generate a diagram" onClose={close}>
      <p className="mb-4 text-[13px] leading-relaxed text-muted">
        Uses Ollama on this device.{' '}
        {edit
          ? 'The prompt and current diagram code go to the selected model.'
          : 'Only the prompt and diagram type go to the selected model.'}
      </p>
      {!result ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            startVersion.current = doc.updatedAt;
            void generate();
          }}
        >
          <textarea
            aria-label="Diagram prompt"
            autoFocus
            className="field min-h-28"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A web client sends orders through an API gateway to a service backed by PostgreSQL…"
            disabled={busy}
          />
          <div className="flex gap-2">
            <select
              className="field min-w-0"
              aria-label="Model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              disabled={busy}
            >
              {models.map((m) => (
                <option key={m.name}>{m.name}</option>
              ))}
            </select>
            <select
              className="field min-w-0"
              aria-label="Diagram type"
              value={type}
              onChange={(e) => setType(e.target.value as DiagramType)}
              disabled={busy}
            >
              <option value="architecture">Architecture</option>
              <option value="flowchart">Flowchart</option>
              <option value="sequence">Sequence</option>
              <option value="erd">Entity relationship</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={edit}
              onChange={(e) => setEdit(e.target.checked)}
              disabled={busy}
            />
            Revise current diagram and keep its notes
          </label>
          <Button variant="primary" disabled={!model || !prompt.trim() || busy}>
            {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {busy ? 'Generating…' : 'Generate'}
          </Button>
          {busy && (
            <Button variant="ghost" type="button" onClick={() => job.current?.abort()}>
              Cancel
            </Button>
          )}
        </form>
      ) : (
        <div className="space-y-3">
          <h3 className="font-semibold">{result.title}</h3>
          {!edit && (
            <textarea
              aria-label="Generated notes"
              className="field"
              value={result.notes}
              onChange={(e) => setResult({ ...result, notes: e.target.value })}
            />
          )}
          <textarea
            aria-label="Generated code"
            className="field min-h-52 font-mono"
            value={result.dsl}
            onChange={(e) => setResult({ ...result, dsl: e.target.value })}
          />
          <p className="hint">
            {graph?.nodes.length} nodes · {graph?.edges.length} connections
          </p>
          <Button
            disabled={busy || !graph?.nodes.length}
            variant="primary"
            onClick={() => void accept()}
          >
            {edit ? 'Replace diagram' : 'Create file'}
          </Button>
          <Button
            disabled={busy}
            variant="ghost"
            onClick={() => {
              setResult(undefined);
              setError('');
            }}
          >
            Back
          </Button>
        </div>
      )}
      {error && (
        <p className="mt-3 text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
    </Popup>
  );
}
