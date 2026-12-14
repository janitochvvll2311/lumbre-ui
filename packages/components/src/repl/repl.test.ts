import { afterEach, describe, expect, it, vi } from 'vitest';
import { LmRepl } from './repl.js';
import type { LmConsole } from '../console/console.js';
import type { LmCodeEditor } from '../code-editor/code-editor.js';

function createRepl(options: Partial<LmRepl> = {}): LmRepl {
  const element = document.createElement('lm-repl') as LmRepl;
  Object.assign(element, options);
  document.body.append(element);
  return element;
}

function outputOf(element: LmRepl): LmConsole {
  const output = element.shadowRoot?.querySelector<LmConsole>('[part~="output"]');
  if (!output) throw new Error('Missing output');
  return output;
}

function textOf(element: LmRepl): string {
  return outputOf(element).shadowRoot?.textContent ?? '';
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('LmRepl', () => {
  it('renders an editor, an action row and a console', async () => {
    const element = createRepl();
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('lm-code-editor')).not.toBeNull();
    expect(element.shadowRoot?.querySelector('[part~="run"]')).not.toBeNull();
    expect(element.shadowRoot?.querySelector('[part~="clear"]')).not.toBeNull();
    expect(outputOf(element).getAttribute('part')).toContain('output');
  });

  it('runs the evaluator and prints its result', async () => {
    const evaluator = vi.fn(({ code }: { code: string }) => `result: ${code}`);
    const element = createRepl({ value: '1 + 1', evaluator });
    const run = vi.fn();
    const result = vi.fn();
    element.addEventListener('lm-repl-run', run);
    element.addEventListener('lm-repl-result', result);
    await element.updateComplete;

    await element.run();
    await element.updateComplete;

    expect(evaluator).toHaveBeenCalledWith(
      expect.objectContaining({ code: '1 + 1', signal: expect.any(AbortSignal) }),
    );
    expect(run).toHaveBeenCalledWith(expect.objectContaining({ detail: { code: '1 + 1' } }));
    expect(result).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { code: '1 + 1', value: 'result: 1 + 1' } }),
    );
    expect(textOf(element)).toContain('1 + 1');
    expect(textOf(element)).toContain('result: 1 + 1');
  });

  it('prints arrays and line objects with their level', async () => {
    const element = createRepl({
      value: 'lines',
      evaluator: () => [{ text: 'warning', level: 'warning' }, 'plain'],
    });
    await element.updateComplete;

    await element.run();
    await element.updateComplete;

    const lines = outputOf(element).shadowRoot?.querySelectorAll('[part~="line"]');
    expect(lines?.[0]?.getAttribute('data-level')).toBe('warning');
    expect(lines?.[1]?.textContent).toContain('plain');
  });

  it('reports evaluator failures without leaving the editor busy', async () => {
    const error = vi.fn();
    const element = createRepl({
      value: 'boom',
      evaluator: () => {
        throw new Error('Boom');
      },
    });
    element.addEventListener('lm-repl-error', error);
    await element.updateComplete;

    await element.run();
    await element.updateComplete;

    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { code: 'boom', message: 'Boom', timedOut: false } }),
    );
    expect(textOf(element)).toContain('Boom');
    expect(element.busy).toBe(false);
  });

  it('aborts the evaluator when the timeout expires', async () => {
    const error = vi.fn();
    let signal: AbortSignal | undefined;
    const element = createRepl({
      timeout: 10,
      evaluator: ({ signal: received }) => {
        signal = received;
        return new Promise(() => {});
      },
    });
    element.addEventListener('lm-repl-error', error);
    await element.updateComplete;

    await element.run();
    await element.updateComplete;

    expect(signal?.aborted).toBe(true);
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({ detail: expect.objectContaining({ timedOut: true }) }),
    );
    expect(textOf(element)).toContain('Evaluation timed out');
  });

  it('does nothing without an evaluator', async () => {
    const element = createRepl({ value: 'noop' });
    await element.updateComplete;

    await element.run();
    await element.updateComplete;

    expect(element.canUndo).toBe(false);
    expect(textOf(element)).not.toContain('noop');
  });

  it('undoes and redoes a run with its output', async () => {
    const element = createRepl({
      evaluator: ({ code }) => `value of ${code}`,
    });
    await element.updateComplete;

    element.value = 'a';
    await element.updateComplete;
    await element.run();
    const first = textOf(element);

    element.value = 'b';
    await element.updateComplete;
    await element.run();
    await element.updateComplete;
    expect(textOf(element)).toContain('value of b');

    element.undo();
    await element.updateComplete;
    expect(element.value).toBe('a');
    expect(textOf(element)).toBe(first);

    element.redo();
    await element.updateComplete;
    expect(element.value).toBe('b');
    expect(textOf(element)).toContain('value of b');
  });

  it('clears the output and the history', async () => {
    const element = createRepl({ value: 'x', evaluator: () => 'done' });
    await element.updateComplete;
    await element.run();
    await element.updateComplete;

    element.clear();
    await element.updateComplete;

    expect(element.canUndo).toBe(false);
    expect(element.canRedo).toBe(false);
    expect(textOf(element)).toContain('Run the input to see output');
  });

  it('runs with Ctrl+Enter from the editor', async () => {
    const evaluator = vi.fn(() => 'ok');
    const element = createRepl({ value: 'go', evaluator });
    await element.updateComplete;
    const editor = element.shadowRoot?.querySelector<LmCodeEditor>('lm-code-editor');
    if (!editor) throw new Error('Missing editor');

    editor.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        ctrlKey: true,
        bubbles: true,
        composed: true,
      }),
    );
    await vi.waitFor(() => expect(evaluator).toHaveBeenCalledTimes(1));
  });

  it('reflects the busy state and disables Run while evaluating', async () => {
    let resolve!: (value: string) => void;
    const element = createRepl({
      value: 'wait',
      evaluator: () => new Promise((done) => (resolve = done)),
    });
    await element.updateComplete;

    const running = element.run();
    await element.updateComplete;

    expect(element.busy).toBe(true);
    expect(element.shadowRoot?.querySelector<HTMLButtonElement>('[part~="run"]')?.disabled).toBe(
      true,
    );

    resolve('done');
    await running;
    await element.updateComplete;

    expect(element.busy).toBe(false);
    expect(element.shadowRoot?.querySelector<HTMLButtonElement>('[part~="run"]')?.disabled).toBe(
      false,
    );
  });
});
