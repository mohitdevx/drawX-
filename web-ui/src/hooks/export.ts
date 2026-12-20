import { exportDiagramBody, type DiagramDocument } from '@drawx/shared-types';
import type { ExportChoice } from '../components/molecules/ExportMenu';
import { absolute, dimensions } from './graph';

const types = {
  mermaid: 'mmd',
  dsl: 'eraser',
  markdown: 'md',
  json: 'json',
  svg: 'svg',
  png: 'png',
};

export async function download(
  doc: DiagramDocument,
  choice: ExportChoice,
  canvas: HTMLDivElement | null
) {
  const anchor = document.createElement('a');
  anchor.download = doc.title.replace(/[/\\:*?"<>|]/g, '-') + '.' + types[choice];
  if (choice === 'png' || choice === 'svg') {
    const view = canvas?.querySelector<HTMLElement>('.react-flow__viewport');
    if (!view) throw new Error('Open the canvas before exporting an image.');
    const boxes = [
      ...doc.nodes.map((n) => ({ ...absolute(n, doc), ...dimensions(n) })),
      ...doc.groups.map((g) => ({ ...absolute({ ...g, groupId: g.parentId }, doc), ...g.size })),
    ];
    if (!boxes.length) throw new Error('Add something to the canvas before exporting.');
    const x = Math.min(...boxes.map((b) => b.x)) - 50,
      y = Math.min(...boxes.map((b) => b.y)) - 50;
    const width = Math.ceil(Math.max(...boxes.map((b) => b.x + b.width)) - x + 50);
    const height =
      Math.ceil(Math.max(...boxes.map((b) => b.y + b.height)) - y + 50) +
      (doc.type === 'sequence' ? doc.edges.length * 74 + 45 : 0);
    const { toPng, toSvg } = await import('html-to-image');
    anchor.href = await (choice === 'png' ? toPng : toSvg)(view, {
      backgroundColor: getComputedStyle(document.body).backgroundColor,
      width,
      height,
      pixelRatio: 2,
      filter: (el) =>
        !el.classList?.contains('react-flow__handle') &&
        !el.classList?.contains('react-flow__resize-control') &&
        !el.classList?.contains('react-flow__viewport-portal'),
      style: { transform: 'translate(' + -x + 'px,' + -y + 'px)', transformOrigin: '0 0' },
    });
  } else {
    anchor.href = URL.createObjectURL(
      new Blob([exportDiagramBody(doc, choice)], {
        type: choice === 'json' ? 'application/json' : 'text/plain',
      })
    );
  }
  anchor.click();
  if (anchor.href.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
}
