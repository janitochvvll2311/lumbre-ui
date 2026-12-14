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

  it('does not record a canceled submission in history', async () => {
    const add = vi.fn();
    const history: PromptHistory = { entries: () => [], add };
    const element = createPrompt({ history });
    await element.updateComplete;
    element.addEventListener('lm-submit', (event) => event.preventDefault());

    await type(element, 'rejected');
    press(element, 'Enter');
    await element.updateComplete;

    expect(add).not.toHaveBeenCalled();
    expect(element.value).toBe('rejected');
  });

  it('keeps a trailing newline in the highlight overlay', async () => {
    const element = createPrompt({ value: 'select 1\n' });
    await element.updateComplete;

    const code = element.shadowRoot?.querySelector('[part~="highlight"] code');
    expect(code?.textContent).toBe('select 1\n\u200b');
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

  it('underlines diagnostics and exposes an accessible summary', async () => {
    const diagnostics = vi.fn(() => [
      { message: 'Unknown column', start: 0, end: 6 },
      { message: 'Loose value', severity: 'warning' as const, start: 8, end: 9 },
    ]);
    const element = createPrompt({ value: 'select, x', language: 'sql', diagnostics });
    await element.updateComplete;

    await vi.waitFor(() =>
      expect(element.shadowRoot?.querySelector('.diagnostic-error')).not.toBeNull(),
    );
    const error = element.shadowRoot?.querySelector('.diagnostic-error');
    expect(error?.textContent).toBe('select');
    expect(error?.getAttribute('title')).toBe('Unknown column');
    expect(element.shadowRoot?.querySelector('.diagnostic-warning')?.textContent).toBe('x');

    const status = element.shadowRoot?.querySelector<HTMLElement>('[part~="status"]');
    expect(status?.textContent).toContain('Errors: 1');
    expect(status?.textContent).toContain('Warnings: 1');
    expect(status?.textContent).toContain('Unknown column');
    expect(inputOf(element).getAttribute('aria-invalid')).toBe('true');
    expect(inputOf(element).getAttribute('aria-describedby')).toBe(status?.id);
  });

  it('emits lm-diagnostic with normalized diagnostics', async () => {
    const listener = vi.fn();
    const element = createPrompt({
      value: 'abc',
      diagnostics: () => [{ message: 'Bad', start: 1, end: 99, severity: 'info' }],
    });
    element.addEventListener('lm-diagnostic', listener);
    await element.updateComplete;

    await vi.waitFor(() => expect(listener).toHaveBeenCalled());
    const detail = listener.mock.lastCall?.[0]?.detail as {
      diagnostics: Array<{ message: string; start: number; end: number }>;
    };
    expect(detail.diagnostics).toEqual([{ message: 'Bad', severity: 'info', start: 1, end: 3 }]);
  });

  it('ignores stale asynchronous diagnostics', async () => {
    const pending: Array<(items: Array<{ message: string; start: number; end: number }>) => void> =
      [];
    const diagnostics = vi.fn(
      () =>
        new Promise<Array<{ message: string; start: number; end: number }>>((resolve) => {
          pending.push(resolve);
        }),
    );
    const element = createPrompt({ value: 'a', diagnostics });
    await element.updateComplete;
    element.refreshDiagnostics();
    await vi.waitFor(() => expect(pending).toHaveLength(1));

    element.value = 'ab';
    await element.updateComplete;
    element.refreshDiagnostics();
    await vi.waitFor(() => expect(pending).toHaveLength(2));

    pending[0]!([{ message: 'stale', start: 0, end: 1 }]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('.diagnostic-error')).toBeNull();

    pending[1]!([]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await element.updateComplete;
    expect(element.shadowRoot?.querySelector('.diagnostic-error')).toBeNull();
  });

  it('refreshes diagnostics immediately after a value change', async () => {
    const diagnostics = vi.fn(() => [{ message: 'Bad', start: 0, end: 1 }]);
    const element = createPrompt({ value: '', diagnostics });
    await element.updateComplete;

    element.value = 'abc';
    element.refreshDiagnostics();
    await element.updateComplete;

    await vi.waitFor(() =>
      expect(element.shadowRoot?.querySelector('.diagnostic-error')).not.toBeNull(),
    );
    expect(diagnostics).toHaveBeenCalledTimes(1);
  });

  it('clears diagnostics when the provider is removed and refreshes on demand', async () => {
    const diagnostics = vi.fn(() => [{ message: 'Bad', start: 0, end: 1 }]);
    const element = createPrompt({ value: 'abc', diagnostics });
    await element.updateComplete;
    await vi.waitFor(() =>
      expect(element.shadowRoot?.querySelector('.diagnostic-error')).not.toBeNull(),
    );

    diagnostics.mockReturnValue([]);
    element.refreshDiagnostics();
    await vi.waitFor(() =>
      expect(element.shadowRoot?.querySelector('.diagnostic-error')).toBeNull(),
    );
    expect(inputOf(element).hasAttribute('aria-invalid')).toBe(false);

    element.diagnostics = () => [{ message: 'Again', start: 0, end: 1 }];
    await element.updateComplete;
    await vi.waitFor(() =>
      expect(element.shadowRoot?.querySelector('.diagnostic-error')).not.toBeNull(),
    );

    element.diagnostics = undefined;
    await element.updateComplete;
    await vi.waitFor(() =>
      expect(element.shadowRoot?.querySelector('.diagnostic-error')).toBeNull(),
    );
  });
});
