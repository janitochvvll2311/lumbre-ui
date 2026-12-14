import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './keyboard.js';
import './keyboard-key.js';
import type { LmKeyboard } from './keyboard.js';
import type { LmKeyboardKey } from './keyboard-key.js';

async function createKeyboard(): Promise<LmKeyboard> {
  const main = document.createElement('main');
  document.body.append(main);
  const keyboard = document.createElement('lm-keyboard') as LmKeyboard;
  keyboard.label = 'Numeric keypad';
  keyboard.innerHTML = `
    <lm-keyboard-key value="1" label="1"></lm-keyboard-key>
    <lm-keyboard-key value="2" label="2"></lm-keyboard-key>
    <lm-keyboard-key value="shift" label="Shift" toggle></lm-keyboard-key>
  `;
  main.append(keyboard);
  await keyboard.updateComplete;
  for (const key of keyboard.querySelectorAll<LmKeyboardKey>('lm-keyboard-key')) {
    await key.updateComplete;
  }
  return keyboard;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-keyboard in the browser', () => {
  it('has no axe violations in both themes', async () => {
    const keyboard = await createKeyboard();

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }

    expect(keyboard.keys).toHaveLength(3);
  });

  it('moves focus with arrows and emits key input', async () => {
    const keyboard = await createKeyboard();
    const keys = [...keyboard.querySelectorAll<LmKeyboardKey>('lm-keyboard-key')];
    const [first, second] = keys;
    if (!first || !second) throw new Error('Missing keys');
    const input = vi.fn();
    keyboard.addEventListener('lm-key-input', input);

    first.focus();
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }),
    );
    await keyboard.updateComplete;

    expect(document.activeElement).toBe(second);
    expect(second.tabIndex).toBe(0);
    expect(first.tabIndex).toBe(-1);

    second.button?.click();
    expect(input).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: '2' } }));
  });
});
