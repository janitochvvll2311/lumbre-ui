import { afterEach, describe, expect, it } from 'vitest';
import './bitmap-editor.js';
import type { LmBitmapEditor } from './bitmap-editor.js';

function createEditor(attrs: Partial<LmBitmapEditor> = {}): LmBitmapEditor {
  const editor = document.createElement('lm-bitmap-editor') as LmBitmapEditor;
  editor.alt = 'Photo';
  Object.assign(editor, attrs);
  document.body.append(editor);
  return editor;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-bitmap-editor', () => {
  it('renders tools, effects and the empty state', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    expect(editor.shadowRoot?.querySelector('canvas')).not.toBeNull();
    expect(editor.shadowRoot?.querySelector('[part~="brush"]')).not.toBeNull();
    expect(editor.shadowRoot?.querySelector('[part~="grayscale"]')).not.toBeNull();
    expect(editor.shadowRoot?.querySelector('[part~="empty"]')?.textContent).toContain(
      'No image loaded',
    );
    expect(editor.shadowRoot?.querySelector('[part~="save"]')?.hasAttribute('disabled')).toBe(true);
  });

  it('rejects unsafe sources and respects readonly', async () => {
    const editor = createEditor({ src: 'javascript:alert(1)', readonly: true });
    await editor.updateComplete;
    await editor.updateComplete;
    expect(editor.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain(
      'Unsupported image source',
    );
    expect(editor.shadowRoot?.querySelector('[part~="brush"]')?.hasAttribute('disabled')).toBe(
      true,
    );
    expect(editor.toDataUrl()).toBe('');
  });

  it('exposes brush and tool controls', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    const size = editor.shadowRoot?.querySelector<HTMLInputElement>('[part~="size"] input');
    if (size) {
      size.value = '24';
      size.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(editor.brushSize).toBe(24);
    expect(editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="eraser"]')?.disabled).toBe(
      true,
    );
  });
});
