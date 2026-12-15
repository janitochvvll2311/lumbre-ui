import { afterEach, describe, expect, it, vi } from 'vitest';
import './image-editor.js';
import type { LmImageEditor } from './image-editor.js';

function createEditor() {
  const editor = document.createElement('lm-image-editor') as LmImageEditor;
  editor.label = 'Photo editor';
  editor.value = { src: 'photo.png', alt: 'Team photo' };
  document.body.append(editor);
  return editor;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('lm-image-editor', () => {
  it('renders the preview and tools with accessible labels', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    const image = editor.shadowRoot?.querySelector<HTMLImageElement>('img[part~="image"]');
    expect(image?.getAttribute('src')).toBe('photo.png');
    expect(image?.getAttribute('alt')).toBe('Team photo');
    expect(editor.shadowRoot?.querySelector('[part~="rotate-left"]')?.textContent).toContain(
      'Rotate left',
    );
    expect(editor.shadowRoot?.querySelector('[part~="brightness"] output')?.textContent).toBe(
      '100%',
    );
  });

  it('rotates, flips, crops, adjusts and resets the document', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    const onChange = vi.fn();
    editor.addEventListener('lm-change', onChange);

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="rotate-left"]')?.click();
    await editor.updateComplete;
    expect(editor.value.rotation).toBe(270);
    expect(editor.dirty).toBe(true);

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="flip-horizontal"]')?.click();
    expect(editor.value.flipX).toBe(true);

    const select = editor.shadowRoot?.querySelector<HTMLSelectElement>('[part~="crop"] select');
    if (select) {
      select.value = 'wide';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    expect(editor.value.crop).toEqual({ x: 0, y: 0.2, width: 1, height: 0.6 });

    const contrast = editor.shadowRoot?.querySelector<HTMLInputElement>('[part~="contrast"] input');
    if (contrast) {
      contrast.value = '150';
      contrast.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(editor.value.adjustments?.contrast).toBe(150);
    expect(onChange).toHaveBeenCalled();

    editor.reset();
    await editor.updateComplete;
    expect(editor.value).toMatchObject({
      src: 'photo.png',
      alt: 'Team photo',
      rotation: 0,
      flipX: false,
      crop: { x: 0, y: 0, width: 1, height: 1 },
      adjustments: { brightness: 100, contrast: 100, saturation: 100 },
    });
  });

  it('distinguishes custom crops and lets the selector restore a preset', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    editor.setCrop({ x: 0.1, y: 0.1, width: 0.5, height: 0.5 });
    await editor.updateComplete;
    const select = editor.shadowRoot?.querySelector<HTMLSelectElement>('[part~="crop"] select');
    expect(select?.value).toBe('custom');

    if (select) {
      select.value = 'full';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    await editor.updateComplete;
    expect(editor.value.crop).toEqual({ x: 0, y: 0, width: 1, height: 1 });
    expect(select?.value).toBe('full');
  });

  it('disables adjustment sliders when there is no image source', async () => {
    const editor = createEditor();
    editor.value = { src: '' };
    await editor.updateComplete;
    for (const part of ['zoom', 'brightness', 'contrast', 'saturation']) {
      const input = editor.shadowRoot?.querySelector<HTMLInputElement>(`[part~="${part}"] input`);
      expect(input?.disabled).toBe(true);
    }
  });

  it('shows empty, unsafe and failed states and respects readonly', async () => {
    const editor = createEditor();
    editor.value = { src: '' };
    await editor.updateComplete;
    expect(editor.shadowRoot?.querySelector('[part~="empty"]')?.textContent).toContain(
      'No image selected',
    );

    editor.value = { src: 'javascript:alert(1)' };
    await editor.updateComplete;
    expect(editor.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain(
      'Unsupported image source',
    );

    editor.value = { src: 'missing.png', alt: 'Missing' };
    editor.readonly = true;
    await editor.updateComplete;
    editor.shadowRoot?.querySelector('img')?.dispatchEvent(new Event('error'));
    await editor.updateComplete;
    expect(editor.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain(
      'Image could not be loaded',
    );
    expect(
      editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="rotate-right"]')?.disabled,
    ).toBe(true);
  });

  it('emits lm-save with the normalized document', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    editor.rotate(90);
    const onSave = vi.fn();
    editor.addEventListener('lm-save', onSave);
    editor.shadowRoot
      ?.querySelector<HTMLElement>('[part~="base"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: { value: expect.objectContaining({ rotation: 90, src: 'photo.png' }) },
      }),
    );
  });
});
