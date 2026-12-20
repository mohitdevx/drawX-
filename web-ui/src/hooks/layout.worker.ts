import { computeAutoLayout } from '@drawx/shared-types/layout';
import type { DiagramDocument } from '@drawx/shared-types';

self.addEventListener(
  'message',
  async ({
    data,
  }: MessageEvent<{
    id: number;
    doc: DiagramDocument;
    direction?: 'RIGHT' | 'DOWN';
  }>) => {
    try {
      const result = await computeAutoLayout(data.doc, data.direction);
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- Dedicated worker channel.
      self.postMessage({ id: data.id, result });
    } catch {
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- Dedicated worker channel.
      self.postMessage({ id: data.id, error: 'Layout failed. Check the connections and groups.' });
    }
  }
);
