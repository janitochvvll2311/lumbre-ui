import { describe, expect, it, vi } from 'vitest';
import { normalizeReplOutput, runRepl } from '@lumbre-ui/core/repl';

describe('normalizeReplOutput', () => {
  it('normalizes strings, lines, arrays and other values', () => {
    expect(normalizeReplOutput('text')).toEqual([{ text: 'text', level: 'info' }]);
    expect(normalizeReplOutput({ text: 'warn', level: 'warning' })).toEqual([
      { text: 'warn', level: 'warning' },
    ]);
    expect(normalizeReplOutput([null, 'a', { text: 2, level: 'error' }, 3])).toEqual([
      { text: 'a', level: 'info' },
      { text: '2', level: 'error' },
      { text: '3', level: 'info' },
    ]);
    expect(normalizeReplOutput(undefined)).toEqual([]);
  });

  it('falls back to info for unknown levels', () => {
    expect(normalizeReplOutput({ text: 'x', level: 'debug' })).toEqual([
      { text: 'x', level: 'info' },
    ]);
  });
});

describe('runRepl', () => {
  it('returns normalized lines and the raw value on success', async () => {
    const outcome = await runRepl({ code: '1+1', evaluator: () => 2 });

    expect(outcome).toEqual({
      ok: true,
      lines: [{ text: '2', level: 'info' }],
      value: 2,
      timedOut: false,
    });
  });

  it('turns a rejection into an error outcome', async () => {
    const outcome = await runRepl({
      code: 'boom',
      evaluator: () => {
        throw new Error('Boom');
      },
    });

    expect(outcome.ok).toBe(false);
    expect(outcome.error).toBe('Boom');
    expect(outcome.lines).toEqual([{ text: 'Boom', level: 'error' }]);
    expect(outcome.timedOut).toBe(false);
  });

  it('aborts and reports a timeout', async () => {
    let signal: AbortSignal | undefined;
    const outcome = await runRepl({
      code: 'wait',
      timeout: 10,
      evaluator: (context) => {
        signal = context.signal;
        return new Promise(() => {});
      },
    });

    expect(signal?.aborted).toBe(true);
    expect(outcome.ok).toBe(false);
    expect(outcome.timedOut).toBe(true);
    expect(outcome.lines[0]?.level).toBe('error');
  });

  it('honors a parent signal', async () => {
    const controller = new AbortController();
    const pending = runRepl({
      code: 'wait',
      signal: controller.signal,
      evaluator: () => new Promise(() => {}),
    });

    controller.abort();
    const outcome = await pending;

    expect(outcome.ok).toBe(false);
    expect(outcome.timedOut).toBe(false);
    expect(outcome.error).toBe('Evaluation aborted');
  });

  it('does not time out when the limit is disabled', async () => {
    const outcome = await runRepl({
      code: 'sync',
      timeout: 0,
      evaluator: () => 'done',
    });

    expect(outcome.ok).toBe(true);
    expect(outcome.lines).toEqual([{ text: 'done', level: 'info' }]);
  });

  it('passes an abort signal to the evaluator', async () => {
    let captured: AbortSignal | undefined;
    const evaluator = vi.fn((context: { code: string; signal: AbortSignal }) => {
      captured = context.signal;
      return 'ok';
    });
    await runRepl({ code: 'x', evaluator });

    expect(evaluator).toHaveBeenCalledWith(
      expect.objectContaining({ code: 'x', signal: expect.any(AbortSignal) }),
    );
    expect(captured?.aborted).toBe(false);
  });
});
