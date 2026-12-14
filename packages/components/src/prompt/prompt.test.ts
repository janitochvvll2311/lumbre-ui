import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getCodeHighlighters,
  registerCodeHighlighter,
  unregisterCodeHighlighter,
} from '../code/tokens.js';
import type { PromptHistory } from '@lumbre-ui/core/history';
import { LmPrompt } from './prompt.js';

function createPrompt(options: Partial<LmPrompt> = {}): LmPrompt {
  const element = document.createElement('lm-prompt') as LmPrompt;
  Object.assign(element, options);
  document.body.append(element);
  return element;
}

function inputOf(element: LmPrompt): HTMLTextAreaElement {
  const input = element.shadowRoot?.querySelector<HTMLTextAreaElement>('textarea');
  if (!input) throw new Error('Missing input');
  return input;
}

async function type(element: LmPrompt, value: string): Promise<void> {
  const input = inputOf(element);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await element.updateComplete;
}

function press(element: LmPrompt, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  inputOf(element).dispatchEvent(event);
  return event;
}

afterEach(() => {
  document.body.replaceChildren();
  for (const entry of getCodeHighlighters()) unregisterCodeHighlighter(entry.id);
});

describe('LmPrompt', () => {
  it('renders a labelled input with the prefix', async () => {
    const element = createPrompt({ prompt: '$', label: 'Shell command' });
    await element.updateComplete;

    expect(inputOf(element).getAttribute('aria-label')).toBe('Shell command');
    expect(element.shadowRoot?.querySelector('[part~="prompt"]')?.textContent).toBe('$');
  });

  it('uses a localized default label', async () => {
    const element = createPrompt();
    await element.updateComplete;

    expect(inputOf(element).getAttribute('aria-label')).toBe('Command line');
  });

  it('emits lm-input on edits', async () => {
    const element = createPrompt();
    await element.updateComplete;
    const input = vi.fn();
    element.addEventListener('lm-input', input);

    await type(element, 'ls');

    expect(element.value).toBe('ls');
    expect(input).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: 'ls' } }));
  });

  it('submits on Enter and records the entry', async () => {
    const element = createPrompt({ prompt: '$' });
    await element.updateComplete;
    const submit = vi.fn();
    element.addEventListener('lm-submit', submit);

    await type(element, 'git status');
    const event = press(element, 'Enter');
    await element.updateComplete;

    expect(event.defaultPrevented).toBe(true);
    expect(submit).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: 'git status' } }),
    );
    expect(element.value).toBe('');
    expect(inputOf(element).value).toBe('');
  });

  it('keeps the value when lm-submit is canceled', async () => {
    const element = createPrompt();
    await element.updateComplete;
    element.addEventListener('lm-submit', (event) => event.preventDefault());

    await type(element, 'keep me');
    press(element, 'Enter');
    await element.updateComplete;

    expect(element.value).toBe('keep me');
    expect(inputOf(element).value).toBe('keep me');
  });

  it('keeps Shift+Enter for a new line instead of submitting', async () => {
    const element = createPrompt();
    await element.updateComplete;
    const submit = vi.fn();
    element.addEventListener('lm-submit', submit);

    await type(element, 'select 1');
    const event = press(element, 'Enter', { shiftKey: true });
    await element.updateComplete;

    expect(event.defaultPrevented).toBe(false);
    expect(submit).not.toHaveBeenCalled();
  });

  it('only navigates history from the first and last lines', async () => {
    const element = createPrompt();
    await element.updateComplete;
    await type(element, 'one');
    press(element, 'Enter');
    await element.updateComplete;

    await type(element, 'select 1\nfrom items');
    const input = inputOf(element);
    input.setSelectionRange(input.value.length, input.value.length);

    const down = press(element, 'ArrowUp');
    await element.updateComplete;
    expect(down.defaultPrevented).toBe(false);
    expect(element.value).toBe('select 1\nfrom items');

    input.setSelectionRange(0, 0);
    press(element, 'ArrowUp');
    await expect.poll(() => element.value).toBe('one');
  });

  it('navigates history with the arrow keys and restores the draft', async () => {
    const element = createPrompt();
    await element.updateComplete;

    await type(element, 'first');
    press(element, 'Enter');
    await type(element, 'second');
    press(element, 'Enter');
    await type(element, 'draft');

    press(element, 'ArrowUp');
    await vi.waitFor(() => expect(element.value).toBe('second'));

    press(element, 'ArrowUp');
    await vi.waitFor(() => expect(element.value).toBe('first'));

    press(element, 'ArrowDown');
    await vi.waitFor(() => expect(element.value).toBe('second'));

    press(element, 'ArrowDown');
    await vi.waitFor(() => expect(element.value).toBe('draft'));
  });

  it('accepts an external history source and clears it', async () => {
    const entries = ['from pty'];
    const add = vi.fn((entry: string) => {
      entries.push(entry);
    });
    const clear = vi.fn(() => {
      entries.splice(0);
    });
    const history: PromptHistory = {
      entries: () => [...entries],
      add,
      clear,
    };
    const element = createPrompt({ history });
    await element.updateComplete;

    press(element, 'ArrowUp');
    await vi.waitFor(() => expect(element.value).toBe('from pty'));

    await type(element, 'next');
    press(element, 'Enter');
    await element.updateComplete;
    expect(add).toHaveBeenCalledWith('next');

    await element.clearHistory();
    expect(clear).toHaveBeenCalledTimes(1);
  });

  it('survives external history notifications', async () => {
    let notify: (() => void) | undefined;
    const history: PromptHistory = {
      entries: () => ['one'],
      add: () => notify?.(),
      subscribe: (listener) => {
        notify = listener;
        return () => {
          notify = undefined;
        };
      },
    };
    const element = createPrompt({ history });
    await element.updateComplete;

    expect(() => notify?.()).not.toThrow();
  });

  it('highlights the value with the resolved language', async () => {
    registerCodeHighlighter({
      id: 'prompt-test',
      languages: ['prompt-test'],
      tokenize: (code) =>
        code.split('\n').map((line) => [{ type: 'keyword', value: line }] as never),
    });
    const element = createPrompt({ language: 'prompt-test', value: 'go' });
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('.token-keyword')?.textContent).toBe('go');
  });

  it('ignores keyboard shortcuts and submission when disabled', async () => {
    const element = createPrompt({ disabled: true });
    await element.updateComplete;
    const submit = vi.fn();
    element.addEventListener('lm-submit', submit);

    press(element, 'Enter');
    await element.updateComplete;

    expect(submit).not.toHaveBeenCalled();
    expect(inputOf(element).disabled).toBe(true);
  });
});
