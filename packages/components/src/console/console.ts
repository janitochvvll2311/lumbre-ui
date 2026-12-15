import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import '../scrollbar/scrollbar.js';
import type { LmScrollbar } from '../scrollbar/scrollbar.js';
import { consoleStyles } from './console.styles.js';

/** Severity of a console line. */
export type ConsoleLevel = 'info' | 'success' | 'warning' | 'error';

/** One line of console output. */
export interface ConsoleLine {
  /** Raw text. It is rendered as text, never as HTML. */
  text: string;
  /** Severity; defaults to `info`. */
  level?: ConsoleLevel;
}

const LEVELS = new Set<ConsoleLevel>(['info', 'success', 'warning', 'error']);

/**
 * A read-only technical output surface for logs and command results.
 *
 * Lines keep their severity, are announced through a polite live region and can
 * be appended imperatively. It is not a terminal: it does not interpret ANSI
 * escapes, host a PTY or accept input; pair it with `lm-code-editor` (see
 * `lm-repl`) when input is needed.
 *
 * @summary Read-only console output with severity levels.
 *
 * @customElement lm-console
 *
 * @part base - Scrollable output region.
 * @part line - One output line.
 * @part text - Line text.
 *
 * @fires lm-clear - Emitted after `clear()` empties the output.
 */
export class LmConsole extends LumbreElement {
  static styles = consoleStyles;

  static properties = {
    lines: { attribute: false },
    maxLines: { attribute: 'max-lines', type: Number },
    autoScroll: { attribute: 'auto-scroll', type: Boolean, reflect: true },
    label: { type: String },
    empty: { type: String },
  };

  /** Current output lines. */
  declare lines: readonly ConsoleLine[];
  /** Maximum retained lines; zero or negative keeps every line. */
  declare maxLines: number;
  /** Scrolls to the newest line after `write()`. */
  declare autoScroll: boolean;
  /** Accessible name of the output region. */
  declare label: string;
  /** Message shown while there are no lines. */
  declare empty: string;

  constructor() {
    super();
    this.lines = [];
    this.maxLines = 1000;
    this.autoScroll = true;
    this.label = '';
    this.empty = '';
    enableLocaleUpdates(this);
  }

  /** Appends one line, trimming the oldest when `maxLines` is reached. */
  write(text: string, level: ConsoleLevel = 'info'): void {
    const line: ConsoleLine = { text: String(text), level: LEVELS.has(level) ? level : 'info' };
    const next = [...this.lines, line];
    this.lines =
      this.maxLines > 0 && next.length > this.maxLines ? next.slice(-this.maxLines) : next;
  }

  /** Removes every line and emits `lm-clear`. */
  clear(): void {
    if (this.lines.length === 0) return;
    this.lines = [];
    this.emit('lm-clear');
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has('lines') && this.maxLines > 0 && this.lines.length > this.maxLines) {
      this.lines = this.lines.slice(-this.maxLines);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('lines') && this.autoScroll) this.scrollToEnd();
  }

  private scrollToEnd(): void {
    this.renderRoot.querySelector<LmScrollbar>('lm-scrollbar')?.scrollToEnd();
  }

  private levelLabel(level: ConsoleLevel): string {
    switch (level) {
      case 'success':
        return msg('Success', { id: 'console.level.success' });
      case 'warning':
        return msg('Warning', { id: 'console.level.warning' });
      case 'error':
        return msg('Error', { id: 'console.level.error' });
      default:
        return msg('Info', { id: 'console.level.info' });
    }
  }

  protected render() {
    return html`<div
      part="base"
      class="base"
      role="log"
      aria-live="polite"
      aria-atomic="false"
      aria-label=${this.label || msg('Console output', { id: 'console.label' })}
    >
      <lm-scrollbar class="scroller">
        <div class="content">
          ${
            this.lines.length === 0
              ? html`<p part="empty" class="empty">
                  ${this.empty || msg('No output yet', { id: 'console.empty' })}
                </p>`
              : this.lines.map((line) => {
                  const level = line.level && LEVELS.has(line.level) ? line.level : 'info';
                  // prettier-ignore
                  return html`<div part="line" class="line" data-level=${level}>${level === 'info' ? nothing : html`<span class="level">${this.levelLabel(level)}: </span>`}<span part="text" class="text">${line.text}</span></div>`;
                })
          }
        </div>
      </lm-scrollbar>
    </div>`;
  }
}

defineElement('lm-console', LmConsole);

declare global {
  interface HTMLElementTagNameMap {
    'lm-console': LmConsole;
  }
}
