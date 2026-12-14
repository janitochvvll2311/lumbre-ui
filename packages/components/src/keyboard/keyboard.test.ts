import { afterEach, describe, expect, it, vi } from 'vitest';
import { LmKeyboard } from './keyboard.js';
import { LmKeyboardKey } from './keyboard-key.js';

function createKeyboard(label = 'Keyboard demo'): LmKeyboard {
  const element = document.createElement('lm-keyboard') as LmKeyboard;
  element.label = label;
  element.innerHTML = `
    <lm-keyboard-key value="a" label="A"></lm-keyboard-key>
    <lm-keyboard-key value="b" label="B"></lm-keyboard-key>
    <lm-keyboard-key value="c" label="C" toggle></lm-keyboard-key>
    <lm-keyboard-key value="d" label="D" disabled></lm-keyboard-key>
  `;
  document.body.append(element);
  return element;
}

function keysOf(element: LmKeyboard): LmKeyboardKey[] {
  return [...element.querySelectorAll<LmKeyboardKey>('lm-keyboard-key')];
}

async function settle(element: LmKeyboard): Promise<void> {
  await element.updateComplete;
  for (const key of keysOf(element)) await key.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-keyboard-key', () => {
  it('renders a button with the label and emits the value', async () => {
    const key = document.createElement('lm-keyboard-key') as LmKeyboardKey;
    key.value = 'Enter';
    key.label = 'Enter';
    document.body.append(key);
    await key.updateComplete;
    const press = vi.fn();
    key.addEventListener('lm-key-press', press);

    key.button?.click();

    expect(key.button?.getAttribute('aria-label')).toBe('Enter');
    expect(press).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: 'Enter' } }));
  });

  it('toggles pressed for toggle keys', async () => {
    const key = document.createElement('lm-keyboard-key') as LmKeyboardKey;
    key.value = 'Shift';
    key.toggle = true;
    document.body.append(key);
    await key.updateComplete;
    const press = vi.fn();
    key.addEventListener('lm-key-press', press);

    key.button?.click();
    await key.updateComplete;

    expect(key.pressed).toBe(true);
    expect(key.button?.getAttribute('aria-pressed')).toBe('true');
    expect(press).toHaveBeenLastCalledWith(
      expect.objectContaining({ detail: { value: 'Shift', pressed: true } }),
    );
  });

  it('names the space key and ignores disabled activation', async () => {
    const key = document.createElement('lm-keyboard-key') as LmKeyboardKey;
    key.value = ' ';
    document.body.append(key);
    await key.updateComplete;
    const press = vi.fn();
    key.addEventListener('lm-key-press', press);

    expect(key.shadowRoot?.textContent).toContain('Space');

    key.disabled = true;
    await key.updateComplete;
    key.button?.click();

    expect(press).not.toHaveBeenCalled();
  });
});

describe('lm-keyboard', () => {
  it('renders a labelled group with a single tab stop', async () => {
    const keyboard = createKeyboard();
    await settle(keyboard);

    const base = keyboard.shadowRoot?.querySelector('[part~="base"]');
    expect(base?.getAttribute('role')).toBe('group');
    expect(base?.getAttribute('aria-label')).toBe('Keyboard demo');
    expect(keysOf(keyboard).map((key) => key.tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it('re-emits key presses as lm-key-input', async () => {
    const keyboard = createKeyboard();
    await settle(keyboard);
    const input = vi.fn();
    keyboard.addEventListener('lm-key-input', input);
    const key = keysOf(keyboard)[1]!;

    key.button?.click();

    expect(input).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: 'b' } }));
  });

  it('moves focus with arrows, Home and End', async () => {
    const keyboard = createKeyboard();
    await settle(keyboard);
    const [first, second, third] = keysOf(keyboard);
    if (!first || !second || !third) throw new Error('Missing keys');

    first.focus();
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }),
    );
    await settle(keyboard);
    expect(document.activeElement).toBe(second);
    expect(second.tabIndex).toBe(0);
    expect(first.tabIndex).toBe(-1);

    second.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true, composed: true }),
    );
    await settle(keyboard);
    expect(document.activeElement).toBe(third);

    third.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true, composed: true }),
    );
    await settle(keyboard);
    expect(document.activeElement).toBe(first);
  });

  it('wraps around and skips disabled keys', async () => {
    const keyboard = createKeyboard();
    await settle(keyboard);
    const [first, , third] = keysOf(keyboard);
    if (!first || !third) throw new Error('Missing keys');

    third.focus();
    third.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }),
    );
    await settle(keyboard);
    expect(document.activeElement).toBe(first);

    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, composed: true }),
    );
    await settle(keyboard);
    expect(document.activeElement).toBe(third);
  });
});
