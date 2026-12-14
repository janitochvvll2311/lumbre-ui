import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './bitmap-editor.js';
import type { LmBitmapEditor } from './bitmap-editor.js';

const SOURCE =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="#4666e0" /></svg>',
  );

async function createLoadedEditor(): Promise<LmBitmapEditor> {
  const editor = document.createElement('lm-bitmap-editor') as LmBitmapEditor;
  editor.alt = 'Blue tile';
  editor.src = SOURCE;
  const loaded = new Promise<void>((resolve) => {
    editor.addEventListener('lm-load', () => resolve(), { once: true });
  });
  const main = document.createElement('main');
  main.append(editor);
  document.body.append(main);
  await loaded;
  await editor.updateComplete;
  return editor;
}

function pixel(editor: LmBitmapEditor, x = 10, y = 10): number[] {
  const canvas = editor.shadowRoot?.querySelector<HTMLCanvasElement>('canvas');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return [];
  return [...context.getImageData(x, y, 1, 1).data];
}

afterEach(() => {
  resetViewport();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-bitmap-editor in the browser', () => {
  it('loads an image, applies effects and supports undo/redo/reset', async () => {
    const editor = await createLoadedEditor();
    expect(editor.shadowRoot?.querySelector<HTMLCanvasElement>('canvas')?.width).toBe(40);
    expect(pixel(editor).slice(0, 3)).toEqual([70, 102, 224]);

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="invert"]')?.click();
    await editor.updateComplete;
    expect(pixel(editor).slice(0, 3)).toEqual([185, 153, 31]);

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="undo"]')?.click();
    await editor.updateComplete;
    expect(pixel(editor).slice(0, 3)).toEqual([70, 102, 224]);

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="redo"]')?.click();
    await editor.updateComplete;
    expect(pixel(editor).slice(0, 3)).toEqual([185, 153, 31]);

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="reset"]')?.click();
    await editor.updateComplete;
    expect(pixel(editor).slice(0, 3)).toEqual([70, 102, 224]);
  });

  it('paints with the brush and exports a PNG blob', async () => {
    const editor = await createLoadedEditor();
    editor.color = '#ff0000';
    editor.brushSize = 8;
    const canvas = editor.shadowRoot?.querySelector<HTMLCanvasElement>('canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pointerEvent = (type: string, x: number, y: number) =>
      new PointerEvent(type, {
        bubbles: true,
        clientX: rect.left + x,
        clientY: rect.top + y,
        pointerId: 1,
        pointerType: 'mouse',
        button: 0,
        buttons: 1,
      });
    canvas.dispatchEvent(pointerEvent('pointerdown', 10, 10));
    canvas.dispatchEvent(pointerEvent('pointermove', 20, 10));
    canvas.dispatchEvent(pointerEvent('pointerup', 20, 10));
    const painted = pixel(editor, 15, 10);
    expect(painted[0]).toBeGreaterThan(200);
    expect(painted[1]).toBeLessThan(80);

    const saved = new Promise<CustomEvent>((resolve) => {
      editor.addEventListener(
        'lm-save',
        (event) => {
          event.preventDefault();
          resolve(event as CustomEvent);
        },
        { once: true },
      );
    });
    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="save"]')?.click();
    const saveEvent = await saved;
    expect(saveEvent.detail.blob).toBeInstanceOf(Blob);
    expect(saveEvent.detail.width).toBe(40);
  });

  it('is axe clean in light and dark themes', async () => {
    const editor = await createLoadedEditor();
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('does not overflow narrow RTL containers', async () => {
    setViewport('mobile');
    document.documentElement.dir = 'rtl';
    const host = document.createElement('div');
    host.style.maxInlineSize = '320px';
    const editor = document.createElement('lm-bitmap-editor') as LmBitmapEditor;
    host.append(editor);
    document.body.append(host);
    await editor.updateComplete;
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
    const brush = editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="brush"]');
    expect(brush?.getBoundingClientRect().height ?? 0).toBeGreaterThanOrEqual(44);
  });
});
