/** Severity of one line produced by a REPL run. */
export type ReplLevel = 'info' | 'success' | 'warning' | 'error';

/** One output line from a REPL run. */
export interface ReplLine {
  /** Raw text. Renderers must escape it. */
  text: string;
  /** Severity; defaults to `info`. */
  level?: ReplLevel;
}

/** Context passed to a {@link ReplEvaluator}. */
export interface ReplEvaluateContext {
  /** Submitted code. */
  code: string;
  /** Aborted when the run times out. */
  signal: AbortSignal;
}

/** Injected evaluator. It returns text, lines or any value to print. */
export type ReplEvaluator = (context: ReplEvaluateContext) => unknown | Promise<unknown>;

/** Options for {@link runRepl}. */
export interface ReplRunOptions {
  /** Code to evaluate. */
  code: string;
  /** Injected evaluator. */
  evaluator: ReplEvaluator;
  /** Milliseconds before aborting. Defaults to `5000`; `0` disables it. */
  timeout?: number;
  /** Optional parent signal; aborts the run when it fires. */
  signal?: AbortSignal;
}

/** Result of one {@link runRepl} call. */
export interface ReplOutcome {
  /** Whether the evaluator resolved without timing out or throwing. */
  ok: boolean;
  /** Normalized lines to print. */
  lines: ReplLine[];
  /** Raw evaluator value on success. */
  value?: unknown;
  /** Error message on failure. */
  error?: string;
  /** Whether the timeout or a parent signal aborted the run. */
  timedOut: boolean;
}

/** Error used internally to signal a timed-out run. */
export class ReplTimeoutError extends Error {}

const LEVELS = new Set<ReplLevel>(['info', 'success', 'warning', 'error']);
const DEFAULT_TIMEOUT = 5000;

/** Normalizes a string, line object, array or any value into output lines. */
export function normalizeReplOutput(value: unknown): ReplLine[] {
  if (Array.isArray(value)) {
    const lines: ReplLine[] = [];
    for (const entry of value) {
      const line = normalizeReplLine(entry);
      if (line) lines.push(line);
    }
    return lines;
  }
  const line = normalizeReplLine(value);
  return line ? [line] : [];
}

function normalizeReplLine(value: unknown): ReplLine | undefined {
  if (value == null) return undefined;
  if (typeof value === 'string') return { text: value, level: 'info' };
  if (typeof value === 'object' && 'text' in value) {
    const line = value as { text: unknown; level?: unknown };
    const level =
      typeof line.level === 'string' && LEVELS.has(line.level as ReplLevel)
        ? (line.level as ReplLevel)
        : 'info';
    return { text: String(line.text), level };
  }
  return { text: String(value), level: 'info' };
}

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message || error.name;
  return String(error);
}

/**
 * Runs an injected evaluator with a timeout and normalizes its output.
 *
 * DOM-free: it does not render, import a runtime or keep history. Pair it with
 * `lm-prompt` and `lm-console` (or any other output surface) and record runs
 * yourself when needed.
 */
export async function runRepl(options: ReplRunOptions): Promise<ReplOutcome> {
  const { code, evaluator } = options;
  const timeout = options.timeout ?? DEFAULT_TIMEOUT;
  const controller = new AbortController();
  const abort = (): void => controller.abort();
  options.signal?.addEventListener('abort', abort, { once: true });

  let timer: ReturnType<typeof setTimeout> | undefined;
  let reason: 'timeout' | 'abort' | undefined;
  const aborted = new Promise<never>((_, reject) => {
    controller.signal.addEventListener(
      'abort',
      () => {
        reason ??= 'abort';
        reject(new Error(reason === 'timeout' ? 'Evaluation timed out' : 'Evaluation aborted'));
      },
      { once: true },
    );
  });

  if (options.signal?.aborted) controller.abort();

  try {
    const result = await Promise.race([
      Promise.resolve(evaluator({ code, signal: controller.signal })),
      aborted,
      new Promise<never>((_, reject) => {
        if (timeout <= 0) return;
        timer = setTimeout(() => {
          reason = 'timeout';
          controller.abort();
          reject(new ReplTimeoutError('Evaluation timed out'));
        }, timeout);
      }),
    ]);
    return { ok: true, lines: normalizeReplOutput(result), value: result, timedOut: false };
  } catch (error) {
    return {
      ok: false,
      lines: [{ text: messageOf(error), level: 'error' }],
      error: messageOf(error),
      timedOut: reason === 'timeout',
    };
  } finally {
    if (timer) clearTimeout(timer);
    options.signal?.removeEventListener('abort', abort);
  }
}
