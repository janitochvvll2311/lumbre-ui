import { afterEach, describe, expect, it, vi } from 'vitest';
import './svg-editor.js';
import type { LmSvgEditor } from './svg-editor.js';

function createEditor(value = '<svg viewBox="0 0 10 10"><rect width="10" height="10" /></svg>') {
  const editor = document.createElement('lm-svg-editor') as LmSvgEditor;
  editor.label = 'Icon source';
  editor.value = value;
  document.body.append(editor);
  return editor;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('lm-svg-editor', () => {
  it('renders a source textarea and a sanitized image preview', async () => {
    const editor = createEditor();
    await editor.updateComplete;

    const code = editor.shadowRoot?.querySelector('lm-code-editor');
    const preview = editor.shadowRoot?.querySelector('lm-image-preview');
    expect(code?.shadowRoot?.querySelector('textarea')).not.toBeNull();
    expect(preview?.shadowRoot?.querySelector('img')?.getAttribute('alt')).toBe('Icon source');
    expect(preview?.shadowRoot?.querySelector('img')?.getAttribute('src')).toContain(
      'data:image/svg+xml',
    );
    expect(preview?.shadowRoot?.querySelector('[part~="metadata"]')?.textContent).toContain(
      'image/svg+xml',
    );
  });

  it('strips active content from the preview', async () => {
    const editor = createEditor(
      '<svg onload="alert(1)"><script>alert(1)</script><rect width="10" height="10" /></svg>',
    );
    await editor.updateComplete;
    const src = editor.shadowRoot
      ?.querySelector('lm-image-preview')
      ?.shadowRoot?.querySelector<HTMLImageElement>('img')
      ?.getAttribute('src');
    const decoded = decodeURIComponent(src?.split(',').slice(1).join(',') ?? '');
    expect(decoded).toContain('<rect');
    expect(decoded).not.toContain('script');
    expect(decoded).not.toContain('onload');
  });

  it('emits input, change and save with the current value', async () => {
    const editor = createEditor('<svg></svg>');
    await editor.updateComplete;
    const onInput = vi.fn();
    const onChange = vi.fn();
    const onSave = vi.fn();
    editor.addEventListener('lm-input', onInput);
    editor.addEventListener('lm-change', onChange);
    editor.addEventListener('lm-save', onSave);

    const textarea = editor.shadowRoot
      ?.querySelector('lm-code-editor')
      ?.shadowRoot?.querySelector<HTMLTextAreaElement>('textarea');
    if (textarea) {
      textarea.value = '<svg><circle r="4" /></svg>';
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.dispatchEvent(new Event('change', { bubbles: true }));
    }
    await editor.updateComplete;
    expect(editor.value).toContain('circle');
    expect(editor.dirty).toBe(true);
    expect(onInput).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: '<svg><circle r="4" /></svg>' } }),
    );
    expect(onChange).toHaveBeenCalled();

    editor.shadowRoot
      ?.querySelector<HTMLElement>('[part~="base"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: editor.value } }),
    );
  });

  it('shows the empty preview message and respects readonly', async () => {
    const editor = createEditor('');
    editor.readonly = true;
    await editor.updateComplete;
    expect(
      editor.shadowRoot
        ?.querySelector('lm-image-preview')
        ?.shadowRoot?.querySelector('[part~="empty"]')?.textContent,
    ).toContain('No image');
    expect(
      editor.shadowRoot
        ?.querySelector('lm-code-editor')
        ?.shadowRoot?.querySelector('textarea')
        ?.hasAttribute('readonly'),
    ).toBe(true);
  });
});
