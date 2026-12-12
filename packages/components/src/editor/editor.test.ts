import { afterEach, describe, expect, it, vi } from 'vitest';
import { LmEditor } from './editor.js';

function createEditor(options: Partial<LmEditor> = {}): LmEditor {
  const editor = document.createElement('lm-editor') as LmEditor;
  Object.assign(editor, options);
  document.body.append(editor);
  return editor;
}

function shadow(editor: LmEditor): ShadowRoot {
  if (!editor.shadowRoot) throw new Error('Missing shadow root');
  return editor.shadowRoot;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('lm-editor', () => {
  it('renders a custom surface and hides empty chrome', async () => {
    const editor = createEditor();
    const surface = document.createElement('div');
    surface.slot = 'surface';
    surface.textContent = 'Custom engine';
    editor.append(surface);
    await editor.updateComplete;

    expect(editor.textContent).toContain('Custom engine');
    expect(shadow(editor).querySelector('slot[name="surface"]')).not.toBeNull();
    expect(shadow(editor).querySelector<HTMLElement>('[part~="header"]')?.hidden).toBe(true);
    expect(shadow(editor).querySelector<HTMLElement>('[part~="toolbar"]')?.hidden).toBe(true);
    expect(shadow(editor).querySelector<HTMLElement>('[part~="status"]')?.hidden).toBe(true);
  });

  it('shows header, toolbar and status when slotted', async () => {
    const editor = createEditor();
    const header = document.createElement('span');
    header.slot = 'header';
    header.textContent = 'Editor';
    const toolbar = document.createElement('button');
    toolbar.slot = 'toolbar';
    toolbar.textContent = 'Format';
    const status = document.createElement('span');
    status.slot = 'status';
    status.textContent = 'Ready';
    editor.append(header, toolbar, status);

    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;

    expect(shadow(editor).querySelector<HTMLElement>('[part~="header"]')?.hidden).toBe(false);
    expect(shadow(editor).querySelector<HTMLElement>('[part~="toolbar"]')?.hidden).toBe(false);
    expect(shadow(editor).querySelector<HTMLElement>('[part~="status"]')?.hidden).toBe(false);
  });

  it('reflects read-only, dirty and loading state', async () => {
    const editor = createEditor({ readonly: true, dirty: true, loading: true });
    await editor.updateComplete;

    expect(editor.hasAttribute('readonly')).toBe(true);
    expect(editor.hasAttribute('dirty')).toBe(true);
    expect(editor.hasAttribute('loading')).toBe(true);
    expect(shadow(editor).querySelector('[part~="loading"]')).not.toBeNull();
    expect(shadow(editor).querySelector('[part~="base"]')?.getAttribute('aria-busy')).toBe('true');
    expect(shadow(editor).querySelector('[role="status"]')?.textContent).toContain('Loading');
  });

  it('labels the region and shows errors', async () => {
    const editor = createEditor({ label: 'Main editor', error: 'Engine crashed' });
    await editor.updateComplete;

    expect(shadow(editor).querySelector('[part~="base"]')?.getAttribute('role')).toBe('group');
    expect(shadow(editor).querySelector('[part~="base"]')?.getAttribute('aria-label')).toBe(
      'Main editor',
    );
    const message = shadow(editor).querySelector('[part~="message"]');
    expect(message?.getAttribute('role')).toBe('alert');
    expect(message?.textContent).toContain('Engine crashed');
  });

  it('emits lm-save on Ctrl+S and can be disabled', async () => {
    const editor = createEditor();
    await editor.updateComplete;

    const base = shadow(editor).querySelector<HTMLElement>('[part~="base"]');
    if (!base) throw new Error('Missing editor base');

    const listener = vi.fn();
    editor.addEventListener('lm-save', listener);
    base.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 's',
        ctrlKey: true,
        bubbles: true,
        composed: true,
      }),
    );

    expect(listener).toHaveBeenCalledTimes(1);

    editor.saveShortcut = false;
    await editor.updateComplete;
    base.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 's',
        ctrlKey: true,
        bubbles: true,
        composed: true,
      }),
    );
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
