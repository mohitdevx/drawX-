import { useState } from 'react';
import { Check, MessageSquarePlus, RotateCcw, Trash2 } from 'lucide-react';
import type { CommentThread } from '@drawx/shared-types';
import { newId } from '../../hooks/useDiagramSync';
import { Popup } from '../atoms/Popup';
import { Button } from '../atoms/Button';

export interface CommentAnchor {
  position?: { x: number; y: number };
  id?: string;
}
export function Comments({
  threads,
  anchor,
  save,
  close,
}: {
  threads: CommentThread[];
  anchor: CommentAnchor;
  save: (list: CommentThread[]) => void;
  close: () => void;
}) {
  const [author, setAuthor] = useState(localStorage.getItem('drawx-name') ?? '');
  const [text, setText] = useState('');
  const [reply, setReply] = useState(anchor.id);
  const selected = threads.find((t) => t.id === reply);
  const change = (thread: CommentThread) =>
    save(threads.map((t) => (t.id === thread.id ? thread : t)));
  return (
    <Popup title="Comments" onClose={close}>
      <div className="max-h-[38vh] space-y-2 overflow-auto">
        {!threads.length && (
          <p className="mb-2 text-muted">
            Start a discussion here or press C to pin a comment to the canvas.
          </p>
        )}
        {threads.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl border p-3 ${reply === t.id ? 'border-brand' : 'border-stroke'}`}
          >
            {t.messages.map((m) => (
              <div key={m.time} className="mb-2">
                <div className="flex justify-between gap-2">
                  <b className="truncate font-semibold">{m.author}</b>
                  <time className="hint shrink-0">{new Date(m.time).toLocaleDateString()}</time>
                </div>
                <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-body">{m.body}</p>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <button className="control text-brand" onClick={() => setReply(t.id)}>
                Reply
              </button>
              <button className="control" onClick={() => change({ ...t, resolved: !t.resolved })}>
                {t.resolved ? <RotateCcw size={14} /> : <Check size={14} />}
                {t.resolved ? 'Reopen' : 'Resolve'}
              </button>
              <button
                aria-label="Delete thread"
                className="control ml-auto"
                onClick={() => {
                  if (confirm('Delete thread?')) {
                    save(threads.filter((c) => t.id !== c.id));
                    setReply(undefined);
                  }
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <form
        className="mt-3 space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          localStorage.setItem('drawx-name', author.trim());
          const message = {
            time: new Date().toISOString(),
            author: author.trim() || 'Guest',
            body: text.trim(),
          };
          if (selected)
            change({ ...selected, resolved: false, messages: [...selected.messages, message] });
          else save([...threads, { id: newId(), position: anchor.position, messages: [message] }]);
          setText('');
          setReply(undefined);
          if (anchor.position) close();
        }}
      >
        <input
          aria-label="Display name"
          className="field"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
        />
        <textarea
          aria-label="Comment"
          autoFocus
          className="field"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            selected
              ? 'Write a reply…'
              : anchor.position
                ? 'Add a pinned comment…'
                : 'Add a comment…'
          }
        />
        <div className="flex items-center gap-2">
          <Button variant="primary" disabled={!text.trim()}>
            <MessageSquarePlus size={15} />
            {selected ? 'Send reply' : 'Post comment'}
          </Button>
          {selected && (
            <Button type="button" variant="ghost" onClick={() => setReply(undefined)}>
              Cancel reply
            </Button>
          )}
        </div>
      </form>
    </Popup>
  );
}
