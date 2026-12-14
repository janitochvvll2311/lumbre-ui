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

function inputOf(element: LmPrompt): HTMLInputElement {
  const input = element.shadowRoot?.querySelector<HTMLInputElement>('input');
  if (!input) throw new Error('Missing input');
  return input;
}

async function type(element: LmPrompt, value: string): Promise<void> {
  const input = inputOf(element);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await element.updateComplete;
}

function press(element: LmPrompt, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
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
