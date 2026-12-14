import { html, type PropertyValues } from 'lit';
import { live } from 'lit/directives/live.js';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { LocalPromptHistory, type PromptHistory } from '@lumbre-ui/core/history';
import { msg } from '@lumbre-ui/core/i18n';
import { resolveCodeLanguage } from '../code/language.js';
import { renderTokenLines, tokenizeCode } from '../code/surface.js';
import { codeTokenStyles } from '../code/token.styles.js';
import { resolveCodeHighlighter } from '../code/tokens.js';
import { promptStyles } from './prompt.styles.js';

/** Detail of `lm-input`. */
export interface PromptInputDetail {
  /** Current value. */
  value: string;
}

/** Detail of `lm-submit`. */
export interface PromptSubmitDetail {
  /** Submitted value. */
  value: string;
}

/**
 * A command prompt with highlighting, multiline editing and input history.
 *
 * Enter submits and Shift+Enter inserts a newline, so multiline input is always
 * explicit; the row grows with the value up to `--lm-prompt-max-height`. The
 * prompt owns no evaluation and no output: it emits `lm-submit` and lets the
 * app decide what to run and where to print. History is a
 * {@link PromptHistory}, so it can be local or app-persisted.
 *
 * @summary Highlighted command prompt with history and explicit multiline.
 *
 * @customElement lm-prompt
 *
 * @part base - Prompt row.
 * @part prompt - Prefix glyph.
 * @part field - Input and highlight wrapper.
 * @part highlight - Highlighted value overlay.
 * @part input - Native textarea.
 *
 * @fires lm-input - Emitted on every edit. Detail: `{ value }`.
 * @fires lm-submit - Emitted on Enter. Detail: `{ value }`. Cancel it to keep
 * the value in the input.
 */
export class LmPrompt extends LumbreElement {
  static styles = [codeTokenStyles, promptStyles];

  static properties = {
    value: { type: String },
    prompt: { type: String },
    language: { type: String },
    label: { type: String },
    history: { attribute: false },
    historyLimit: { attribute: 'history-limit', type: Number },
    disabled: { type: Boolean, reflect: true },
  };

  /** Current input. */
  declare value: string;
  /** Prefix glyph or text, for example `$`. */
  declare prompt: string;
  /** Language used for highlighting the input. */
  declare language: string;
  /** Accessible name of the input. */
  declare label: string;
  /** History source. Defaults to an internal local list. */
  declare history: PromptHistory | undefined;
  /** Maximum local history entries. Defaults to `100`. */
  declare historyLimit: number;
  /** Disables editing and history navigation. */
  declare disabled: boolean;

  private localHistory: LocalPromptHistory | undefined;
  private unsubscribe: (() => void) | undefined;
  private cursor = 0;
  private draft = '';
  private composing = false;

  constructor() {
    super();
    this.value = '';
    this.prompt = '';
    this.language = '';
    this.label = '';
    this.history = undefined;
    this.historyLimit = 100;
    this.disabled = false;
  }

  /**
   * Submits the current value and records it in the history.
   *
   * The input is cleared after a successful submission. Cancel `lm-submit` to
   * keep the value (for example, to show a validation error).
   */
  submit(): void {
    if (this.disabled) return;
    const value = this.input?.value ?? this.value;
    this.value = value;
    const event = this.emit('lm-submit', { value } satisfies PromptSubmitDetail, {
      cancelable: true,
    });
    this.resetNavigation();
    void this.remember(value);
    if (!event.defaultPrevented) this.setValue('');
  }

  /** Replaces the input with the previous history entry. */
  async previous(): Promise<void> {
    if (this.disabled) return;
    const entries = await this.readEntries();
    if (entries.length === 0) return;
    if (this.cursor === 0) this.draft = this.value;
    this.cursor = Math.min(this.cursor + 1, entries.length);
    this.setValue(entries[entries.length - this.cursor] ?? '');
  }

  /** Moves forward through history, ending at the current draft. */
  async next(): Promise<void> {
    if (this.disabled || this.cursor === 0) return;
    const entries = await this.readEntries();
    this.cursor = Math.max(0, this.cursor - 1);
    this.setValue(this.cursor === 0 ? this.draft : (entries[entries.length - this.cursor] ?? ''));
  }

  /** Forgets every recorded entry. */
  async clearHistory(): Promise<void> {
    await this.historySource.clear?.();
    this.resetNavigation();
  }

  /** Focuses the input. */
  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  private get historySource(): PromptHistory {
    if (this.history) return this.history;
    this.localHistory ??= new LocalPromptHistory({ limit: this.historyLimit });
    return this.localHistory;
  }

  private async readEntries(): Promise<readonly string[]> {
    try {
      return await this.historySource.entries();
    } catch {
      return [];
    }
  }

  private async remember(value: string): Promise<void> {
    try {
      await this.historySource.add(value);
    } catch {
      // A failing remote history must not break submission.
    }
  }

  private readonly resetNavigation = (): void => {
    this.cursor = 0;
    this.draft = '';
  };

  private setValue(value: string): void {
    this.value = value;
    const input = this.input;
    if (!input) return;
    input.value = value;
    const end = value.length;
    input.setSelectionRange(end, end);
  }

  private get input(): HTMLTextAreaElement | null {
    return this.renderRoot.querySelector<HTMLTextAreaElement>('[part~="input"]');
  }

  private get highlight(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="highlight"]');
  }

  private get field(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="field"]');
  }

  /**
   * Matches the highlight width to the textarea once the visible scrollbar
   * appears, so multiline wrapping stays aligned.
   */
  private syncScrollbar(): void {
    const input = this.input;
    const field = this.field;
    if (!input || !field) return;
    const width =
      input.scrollHeight > input.clientHeight ? input.offsetWidth - input.clientWidth : 0;
    field.style.setProperty('--lm-prompt-scrollbar', `${width}px`);
  }

  private readonly handleInput = (): void => {
    const input = this.input;
    if (!input) return;
    this.value = input.value;
    this.resetNavigation();
    this.emit('lm-input', { value: this.value } satisfies PromptInputDetail);
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || this.disabled || this.composing) return;

    if (event.key === 'Enter') {
      // Shift+Enter inserts a newline; plain or Ctrl/Cmd+Enter submits.
      if (event.shiftKey || event.altKey) return;
      event.preventDefault();
      this.submit();
      return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    if (event.key === 'ArrowUp') {
      if (!this.onEdge('up')) return;
      event.preventDefault();
      void this.previous();
      return;
    }
    if (event.key === 'ArrowDown') {
      if (!this.onEdge('down')) return;
      event.preventDefault();
      void this.next();
    }
  };

  /** True when the caret sits on the first or last line, with no selection. */
  private onEdge(direction: 'up' | 'down'): boolean {
    const input = this.input;
    if (!input || input.selectionStart !== input.selectionEnd) return false;
    const position = input.selectionStart ?? 0;
    return direction === 'up'
      ? !input.value.slice(0, position).includes('\n')
      : !input.value.slice(position).includes('\n');
  }

  private readonly handleScroll = (): void => {
    const input = this.input;
    const highlight = this.highlight;
    if (input && highlight) highlight.scrollTop = input.scrollTop;
  };

  private readonly handleCompositionStart = (): void => {
    this.composing = true;
  };

  private readonly handleCompositionEnd = (): void => {
    this.composing = false;
  };

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncScrollbar();
    if (changed.has('history') || changed.has('historyLimit')) {
      this.unsubscribe?.();
      this.unsubscribe = this.historySource.subscribe?.(this.resetNavigation);
      this.resetNavigation();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }

  private renderHighlight() {
    const language = resolveCodeLanguage({ language: this.language });
    const lines = tokenizeCode(this.value, resolveCodeHighlighter(language), language);
    return [
      renderTokenLines(lines),
      // Keeps the last empty line when the value ends with a newline.
      html`<span aria-hidden="true">${'\u200b'}</span>`,
    ];
  }

  protected render() {
    return html`<div part="base" class="base">
      <span part="prompt" class="prompt" aria-hidden="true">${this.prompt}</span>
      <div part="field" class="field">
        <pre
          part="highlight"
          class="highlight"
          aria-hidden="true"
        ><code>${this.renderHighlight()}</code></pre>
        <textarea
          part="input"
          class="input"
          rows="1"
          .value=${live(this.value)}
          ?disabled=${this.disabled}
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
          enterkeyhint="send"
          aria-label=${this.label || msg('Command line', { id: 'prompt.label' })}
          @input=${this.handleInput}
          @keydown=${this.handleKeyDown}
          @scroll=${this.handleScroll}
          @compositionstart=${this.handleCompositionStart}
          @compositionend=${this.handleCompositionEnd}
        ></textarea>
      </div>
    </div>`;
  }
}

defineElement('lm-prompt', LmPrompt);

declare global {
  interface HTMLElementTagNameMap {
    'lm-prompt': LmPrompt;
  }
}
