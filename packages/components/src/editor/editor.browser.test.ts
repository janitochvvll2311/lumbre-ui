import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './editor.js';
import type { LmEditor } from './editor.js';

function createEditor(): LmEditor {
  const main = document.createElement('main');
  main.style.inlineSize = '520px';
  const editor = document.createElement('lm-editor') as LmEditor;
  editor.label = 'Editor demo';

  const header = document.createElement('strong');
  header.slot = 'header';
  header.textContent = 'main.ts';

  const toolbar = document.createElement('div');
  toolbar.slot = 'toolbar';
  toolbar.textContent = 'Toolbar';

  const surface = document.createElement('div');
  surface.slot = 'surface';
  surface.contentEditable = 'true';
  surface.textContent = 'Custom surface content';

  const status = document.createElement('span');
  status.slot = 'status';
  status.textContent = 'Ready';

  editor.append(header, toolbar, surface, status);
  main.append(editor);
  document.body.append(main);
  return editor;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-editor in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await editor.updateComplete;
      await expectAxeClean();
    }
  });

  it('has no axe violations with loading and error states', async () => {
    const editor = createEditor();
    editor.loading = true;
    editor.error = 'Engine crashed';
    await editor.updateComplete;

    await expectAxeClean();
  });

  it('emits lm-save from the custom surface', async () => {
    const editor = createEditor();
    await editor.updateComplete;

    const surface = editor.querySelector<HTMLElement>('[slot="surface"]');
    if (!surface) throw new Error('Missing surface');

    const listener = vi.fn();
    editor.addEventListener('lm-save', listener);
    surface.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 's',
        ctrlKey: true,
        bubbles: true,
        composed: true,
      }),
    );

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('has no axe violations in RTL', async () => {
    document.documentElement.dir = 'rtl';
    const editor = createEditor();
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await editor.updateComplete;

    await expectAxeClean();
  });
});
