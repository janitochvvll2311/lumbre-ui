import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { CommandHistory, type HistoryEntry } from '@lumbre-ui/core/history';
import { msg } from '@lumbre-ui/core/i18n';
import type { ConsoleLevel, ConsoleLine } from '../console/console.js';
import '../code-editor/code-editor.js';
import '../console/console.js';
import type { LmCodeEditor } from '../code-editor/code-editor.js';
import type { LmConsole } from '../console/console.js';
import { replStyles } from './repl.styles.js';

/** Context passed to the injected evaluator. */
export interface ReplEvaluateContext {
  /** Code submitted by the user. */
  code: string;
  /** Aborted when `timeout` expires. */
  signal: AbortSignal;
}

/** Injected evaluator. It returns text, lines or any value to print. */
export type ReplEvaluator = (context: ReplEvaluateContext) => unknown | Promise<unknown>;

/** Detail of `lm-repl-run`. */
export interface ReplRunDetail {
  /** Submitted code. */
  code: string;
}

/** Detail of `lm-repl-result`. */
export interface ReplResultDetail {
  /** Submitted code. */
  code: string;
  /** Raw evaluator result. */
  value: unknown;
}

/** Detail of `lm-repl-error`. */
export interface ReplErrorDetail {
  /** Submitted code. */
  code: string;
  /** Error or timeout message. */
  message: string;
  /** Whether the timeout aborted the evaluation. */
  timedOut: boolean;
}

/** Value and output captured by one history step. */
interface ReplSnapshot {
  code: string;
  lines: readonly ConsoleLine[];
}

class ReplTimeoutError extends Error {}

const LEVELS = new Set<ConsoleLevel>(['info', 'success', 'warning', 'error']);

function normalizeLine(value: unknown): ConsoleLine | undefined {
  if (value == null) return undefined;
  if (typeof value === 'string') return { text: value, level: 'info' };
  if (typeof value === 'object' && 'text' in value) {
    const line = value as { text: unknown; level?: unknown };
    const level =
      typeof line.level === 'string' && LEVELS.has(line.level as ConsoleLevel)
        ? (line.level as ConsoleLevel)
        : 'info';
    return { text: String(line.text), level };
  }
  return { text: String(value), level: 'info' };
}

function normalizeOutput(value: unknown): ConsoleLine[] {
  if (Array.isArray(value)) {
    return value
      .map((entry) => normalizeLine(entry))
      .filter((line): line is ConsoleLine => line !== undefined);
  }
  const line = normalizeLine(value);
  return line ? [line] : [];
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message || error.name;
  return String(error);
}

/**
 * A REPL surface composed from `lm-code-editor` and `lm-console`.
 *
 * The evaluator is injected: the component ships no language runtime, worker or
 * sandbox. Every run is recorded in a `CommandHistory` of value and output, so
 * `undo()` restores the previous submission and its output.
 *
 * @summary Evaluator-driven REPL over the code editor and console.
 *
 * @customElement lm-repl
 *
 * @part base - Layout wrapper.
 * @part editor - Input editor.
 * @part toolbar - Action row.
 * @part run - Run button.
 * @part clear - Clear button.
 * @part output - Output console.
 *
 * @fires lm-repl-run - Emitted when an evaluation starts. Detail: `{ code }`.
 * @fires lm-repl-result - Emitted after a successful evaluation. Detail:
 * `{ code, value }`.
 * @fires lm-repl-error - Emitted on failure or timeout. Detail:
 * `{ code, message, timedOut }`.
 */
export class LmRepl extends LumbreElement {
  static styles = replStyles;

  static properties = {
    value: { type: String },
    language: { type: String },
    evaluator: { attribute: false },
    timeout: { type: Number },
    label: { type: String },
    busy: { type: Boolean, reflect: true },
  };

  /** Current input. */
  declare value: string;
  /** Language passed to the editor. */
  declare language: string;
  /** Injected evaluator. Without one, `run()` does nothing. */
  declare evaluator: ReplEvaluator | undefined;
  /** Milliseconds before an evaluation is aborted; zero disables the limit. */
  declare timeout: number;
  /** Accessible name for the editor and output region. */
  declare label: string;
  /** Whether an evaluation is running. */
  declare busy: boolean;

  private readonly history = new CommandHistory<ReplSnapshot>();
  private snapshot: ReplSnapshot = { code: '', lines: [] };

  constructor() {
    super();
    this.value = '';
    this.language = '';
    this.evaluator = undefined;
    this.timeout = 5000;
    this.label = '';
    this.busy = false;
  }

  /** Whether `undo()` has a run to restore. */
  get canUndo(): boolean {
    return this.history.canUndo;
  }

  /** Whether `redo()` has a run to restore. */
  get canRedo(): boolean {
    return this.history.canRedo;
  }

  /** Evaluates the current value. Does nothing without an evaluator. */
  async run(): Promise<void> {
    const evaluator = this.evaluator;
    if (!evaluator || this.busy) return;

    const code = this.value;
    const before = this.snapshot;
    this.busy = true;
    this.emit('lm-repl-run', { code } satisfies ReplRunDetail);
    this.requestUpdate();

    const controller = new AbortController();
    const limit = Math.max(0, this.timeout);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const lines: ConsoleLine[] = [];

    try {
      const result = await Promise.race([
        Promise.resolve(evaluator({ code, signal: controller.signal })),
        new Promise<never>((_, reject) => {
          if (limit === 0) return;
          timer = setTimeout(() => {
            controller.abort();
            reject(new ReplTimeoutError(msg('Evaluation timed out', { id: 'repl.timeout' })));
          }, limit);
        }),
      ]);
      lines.push(...normalizeOutput(result));
      for (const line of lines) this.output?.write(line.text, line.level);
      this.emit('lm-repl-result', { code, value: result } satisfies ReplResultDetail);
    } catch (error) {
      const timedOut = error instanceof ReplTimeoutError;
      const message = errorMessage(error);
      const line: ConsoleLine = { text: message, level: 'error' };
      lines.push(line);
      this.output?.write(line.text, 'error');
      this.emit('lm-repl-error', { code, message, timedOut } satisfies ReplErrorDetail);
    } finally {
      if (timer) clearTimeout(timer);
      this.busy = false;
      const after: ReplSnapshot = { code, lines: [...before.lines, ...lines] };
      this.record(before, after);
      this.requestUpdate();
    }
  }

  /** Empties the output and the recorded runs. */
  clear(): void {
    this.output?.clear();
    this.history.clear();
    this.snapshot = { code: this.value, lines: [] };
  }

  /** Restores the previous submission and its output. */
  undo(): void {
    this.travel(this.history.undo(this.snapshot));
  }

  /** Reapplies the next submission and its output. */
  redo(): void {
    this.travel(this.history.redo(this.snapshot));
  }

  /** Forgets the recorded runs without clearing the output. */
  resetHistory(): void {
    this.history.clear();
    this.snapshot = this.currentSnapshot();
  }

  private record(before: ReplSnapshot, after: ReplSnapshot): void {
    if (before.code === after.code && before.lines.length === after.lines.length) return;
    const entry: HistoryEntry<ReplSnapshot> = {
      apply: () => after,
      revert: () => before,
    };
    this.history.execute(entry, before);
    this.snapshot = after;
  }

  private travel(next: ReplSnapshot): void {
    if (next === this.snapshot) return;
    this.snapshot = next;
    this.value = next.code;
    const output = this.output;
    output?.clear();
    for (const line of next.lines) output?.write(line.text, line.level);
    this.requestUpdate();
  }

  private currentSnapshot(): ReplSnapshot {
    return { code: this.value, lines: [...(this.output?.lines ?? [])] };
  }

  private get editor(): LmCodeEditor | null {
    return this.renderRoot.querySelector<LmCodeEditor>('[part~="editor"]');
  }

  private get output(): LmConsole | null {
    return this.renderRoot.querySelector<LmConsole>('[part~="output"]');
  }

  private readonly handleInput = (): void => {
    this.value = this.editor?.value ?? '';
  };

  private readonly handleRunKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' || (!event.ctrlKey && !event.metaKey)) return;
    event.preventDefault();
    void this.run();
  };

  protected render() {
    const label = this.label || msg('REPL', { id: 'repl.label' });
    return html`<div part="base" class="base">
      <lm-code-editor
        part="editor"
        .value=${this.value}
        language=${this.language || nothing}
        label=${label}
        @lm-input=${this.handleInput}
        @keydown=${this.handleRunKey}
      ></lm-code-editor>
      <div part="toolbar" class="toolbar">
        <button part="run" class="action" type="button" ?disabled=${this.busy} @click=${this.run}>
          ${msg('Run', { id: 'repl.run' })}
        </button>
        <button part="clear" class="action" type="button" @click=${this.clear}>
          ${msg('Clear', { id: 'repl.clear' })}
        </button>
      </div>
      <lm-console
        part="output"
        .label=${msg('Output', { id: 'repl.output' })}
        .empty=${msg('Run the input to see output', { id: 'repl.empty' })}
      ></lm-console>
    </div>`;
  }
}

defineElement('lm-repl', LmRepl);

declare global {
  interface HTMLElementTagNameMap {
    'lm-repl': LmRepl;
  }
}
