import type { DiagramDocument } from '@drawx/shared-types';

let worker: Worker | undefined;
let request = 0;
const jobs = new Map<
  number,
  {
    resolve: (doc: DiagramDocument) => void;
    reject: (error: Error) => void;
  }
>();

export function layout(doc: DiagramDocument, direction?: 'RIGHT' | 'DOWN') {
  if (!worker) {
    worker = new Worker(new URL('./layout.worker.ts', import.meta.url), { type: 'module' });
    worker.addEventListener('message', ({ data: { id, result, error } }) => {
      const job = jobs.get(id);
      jobs.delete(id);
      if (error) job?.reject(new Error(error));
      else job?.resolve(result);
    });
    worker.addEventListener('error', () => {
      for (const job of jobs.values()) job.reject(new Error('Unable to load the layout engine.'));
      jobs.clear();
      worker?.terminate();
      worker = undefined;
    });
  }
  return new Promise<DiagramDocument>((resolve, reject) => {
    const id = ++request;
    jobs.set(id, { resolve, reject });
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- Worker messages have no target origin.
    worker!.postMessage({ id, doc, direction });
  });
}
