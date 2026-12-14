import { html, nothing, type PropertyValues } from 'lit';
import { live } from 'lit/directives/live.js';
import { createId, defineElement } from '@lumbre-ui/core';
import { CommandHistory, type HistoryEntry } from '@lumbre-ui/core/history';
import { msg } from '@lumbre-ui/core/i18n';
import { EditorShellElement } from '../editor/editor-shell.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';
import { getCodeLanguageLabel, resolveCodeLanguage } from '../code/language.js';
import { displayOffset, renderGutter, tokenizeCode } from '../code/surface.js';
import { resolveCodeHighlighter, type CodeHighlighter } from '../code/tokens.js';
import { codeTokenStyles } from '../code/token.styles.js';
import { resolveEditorShortcut } from '../editor/shortcuts.js';
import {
  resolveCodeEditorAdapter,
  type CodeEditorAdapter,
  type CodeEditorAdapterContext,
  type CodeEditorSelection,
  type CodeEditorSession,
  type CodeEditorStatus,
} from './adapters.js';
import {
  completionPrefix,
  completionRange,
  filterCodeCompletions,
  normalizeCodeCompletions,
  type CodeCompletionInsertDetail,
  type CodeCompletionItem,
  type CodeCompletionProvider,
} from './completion.js';
import {
  decorateCodeLines,
  normalizeCodeDiagnostics,
  type CodeDiagnostic,
  type CodeDiagnosticEventDetail,
  type CodeDiagnosticProvider,
  type CodeDiagnosticSeverity,
  type DecoratedCodeToken,
} from './diagnostic.js';
import {
  convertCodeEditorEol,
  detectCodeEditorEol,
  isCodeEditorEol,
  mapCodeEditorEolOffset,
  type CodeEditorEol,
} from './eol.js';
import { codeEditorStyles } from './code-editor.styles.js';
import { indentationForNewLine, normalizeIndentSize } from './indent.js';

/** Tab behavior when the textarea has focus. */
export type CodeEditorTabBehavior = 'indent' | 'focus';

/** Detail of `lm-input`. */
export interface CodeEditorInputDetail {
  /** Current value. */
  value: string;
  /** Whether the value differs from the last clean baseline. */
  dirty: boolean;
}

/** Detail of `lm-change`. */
export interface CodeEditorChangeDetail {
  /** Current value. */
  value: string;
}

/** Detail of `lm-save`. */
export interface CodeEditorSaveDetail {
  /** Current value. */
  value: string;
}

/** Detail of `lm-eol-change`. */
export interface CodeEditorEolChangeDetail {
  /** Line ending applied to the whole value. */
  eol: CodeEditorEol;
  /** Value after the conversion. */
  value: string;
}

/** Detail of `lm-indent-change`. */
export interface CodeEditorIndentChangeDetail {
  /** Normalized indentation width in spaces. */
  size: number;
}

/** Detail of `lm-history-change`. */
export interface CodeEditorHistoryEventDetail {
  /** Whether {@link LmCodeEditor.undo} has a step to revert. */
  canUndo: boolean;
  /** Whether {@link LmCodeEditor.redo} has a step to reapply. */
  canRedo: boolean;
}

/** Editor value and selection captured by one history step. */
interface CodeEditorSnapshot {
  value: string;
  start: number;
  end: number;
}

/** Internal history entry that also marks a typing burst for coalescing. */
interface CodeEditorHistoryEntry extends HistoryEntry<CodeEditorSnapshot> {
  typing?: boolean;
  at?: number;
}

/** Time window in milliseconds that groups consecutive keystrokes. */
const TYPING_WINDOW = 800;

/**
 * A text and code editor with a built-in textarea engine and pluggable engine
 * adapters.
 *
 * The built-in engine renders a highlighted overlay when a highlighter is
 * registered; without one it remains a plain textarea with an optional gutter.
 * External engines are registered by the application and never bundled. The
 * component never persists anything: it emits `lm-save` and the application
 * writes the value, then clears `dirty`.
 *
 * @summary Text and code editor with pluggable engines.
 *
 * @customElement lm-code-editor
 *
 * @slot header - Optional title or heading content.
 * @slot toolbar - Optional actions above the editor.
 * @slot status - Extra status content.
 * @slot actions - Optional actions aligned to the end of the header.
 *
 * @part base - The editor wrapper.
 * @part header - Header row.
 * @part toolbar - Toolbar row.
 * @part surface - The editing surface.
 * @part gutter - Line-number gutter.
 * @part gutter-track - Scrollable gutter content.
 * @part editor - The textarea and highlight wrapper.
 * @part highlight - The highlighted overlay.
 * @part textarea - The native textarea.
 * @part engine - Host for an external engine.
 * @part loading - Loading overlay.
 * @part message - Error message.
 * @part completion - Completion popup wrapper.
 * @part completion-list - Completion listbox.
 * @part completion-option - One completion option.
 * @part completion-label - Option label.
 * @part completion-detail - Option detail.
 * @part status - Status row.
 * @part status-language - Resolved language label.
 * @part status-position - Line and column.
 * @part diagnostic-count - Error and warning counters in the status row.
 * @part status-eol - Line-ending selector in the status row.
 * @part dirty - Unsaved-changes indicator.
 *
 * @cssprop --lm-code-editor-min-block - Minimum editing height.
 * @cssprop --lm-editor-bg - Editor background.
 * @cssprop --lm-editor-border - Border color.
 * @cssprop --lm-editor-radius - Corner radius.
 * @cssprop --lm-code-font - Code font family.
 * @cssprop --lm-code-font-size - Code font size.
 * @cssprop --lm-code-line-height - Code line height.
 * @cssprop --lm-code-padding - Editor padding.
 * @cssprop --lm-code-gutter-bg - Gutter background.
 * @cssprop --lm-code-gutter-fg - Gutter text color.
 * @cssprop --lm-code-keyword - Keyword color.
 * @cssprop --lm-code-string - String color.
 * @cssprop --lm-code-comment - Comment color.
 *
 * @fires lm-input - Emitted on every user edit. Detail: `{ value, dirty }`.
 * @fires lm-change - Emitted when the textarea commits a value. Detail: `{ value }`.
 * @fires lm-save - Emitted on Ctrl/Cmd+S. Detail: `{ value }`.
 * @fires lm-selection-change - Emitted when the selection changes.
 * @fires lm-completion-insert - Emitted when a completion is accepted. Detail:
 * `{ item, value, position }`.
 * @fires lm-diagnostic - Emitted when diagnostics are recalculated. Detail:
 * `{ diagnostics }`.
 * @fires lm-history-change - Emitted when undo or redo availability changes.
 * Detail: `{ canUndo, canRedo }`.
 * @fires lm-eol-change - Emitted when the line-ending selector rewrites the
 * value. Detail: `{ eol, value }`.
 * @fires lm-indent-change - Emitted when the indentation selector changes the
 * width. Detail: `{ size }`.
 * @fires lm-error - Emitted when a requested adapter cannot mount.
 */
export class LmCodeEditor extends EditorShellElement {
  static styles = [editorShellStyles, codeTokenStyles, codeEditorStyles];

  static properties = {
    ...EditorShellElement.properties,
    value: { type: String },
    language: { type: String },
    name: { type: String },
    mimeType: { attribute: 'mime-type', type: String },
    file: { attribute: false },
    lineNumbers: { attribute: 'line-numbers', type: Boolean, reflect: true },
    wrap: { type: Boolean, reflect: true },
    indentSize: { attribute: 'indent-size', type: Number },
    tabBehavior: { attribute: 'tab-behavior', type: String },
    highlighter: { attribute: false },
    adapter: { type: String },
    adapters: { attribute: false },
    completions: { attribute: false },
    completionTriggers: { attribute: 'completion-triggers', type: String },
    diagnostics: { attribute: false },
    history: { attribute: false },
  };

  /** Current source value. */
  declare value: string;
  /** Explicit language id or alias. */
  declare language: string;
  /** File name used for language detection. */
  declare name: string;
  /** MIME type used for language detection. */
  declare mimeType: string;
  /** File used for name and MIME detection only. Its contents are never read. */
  declare file: File | undefined;
  /** Shows a logical line-number gutter. */
  declare lineNumbers: boolean;
  /** Wraps long lines. Disables the highlighted overlay and gutter. */
  declare wrap: boolean;
  /** Number of spaces inserted by Tab. */
  declare indentSize: number;
  /** Whether Tab indents or moves focus. */
  declare tabBehavior: CodeEditorTabBehavior;
  /** Instance highlighter override. */
  declare highlighter: CodeHighlighter | undefined;
  /** Explicit engine adapter id. Empty or `textarea` uses the built-in engine. */
  declare adapter: string;
  /** Instance engine adapters. */
  declare adapters: readonly CodeEditorAdapter[];
  /**
   * Optional completion provider for the built-in textarea engine. External
   * adapters own their completions.
   */
  declare completions: CodeCompletionProvider | undefined;
  /**
   * Characters that open completions even without a word prefix, besides
   * identifiers. Defaults to `.`.
   */
  declare completionTriggers: string;
  /**
   * Optional diagnostic provider for the built-in textarea engine. External
   * adapters own their diagnostics.
   */
  declare diagnostics: CodeDiagnosticProvider | undefined;
  /**
   * Records value and selection edits in an internal command history and
   * enables `undo()`/`redo()` plus the usual keyboard shortcuts. When `false`,
   * the editor keeps the native textarea undo stack.
   */
  declare history: boolean;

  private selectionState: CodeEditorSelection = { start: 0, end: 0, line: 1, column: 1 };
  private initialValue = '';
  private baselineValue = '';
  private initialized = false;
  private composing = false;
  private engineStatus: Partial<CodeEditorStatus> = {};
  private engineError = '';
  private engineLoading = false;
  private failedAdapter = '';
  private session: CodeEditorSession | undefined;
  private sessionAdapterId = '';
  private sessionHost: HTMLElement | undefined;
  private pendingAdapterId = '';
  private adapterToken = 0;
  private disconnectToken = 0;
  private completionOpen = false;
  private completionPending = false;
  private completionItems: CodeCompletionItem[] = [];
  private completionIndex = -1;
  private completionStart = 0;
  private completionEnd = 0;
  private completionLeft = 0;
  private completionTop = 0;
  private completionAbove = false;
  private completionToken = 0;
  private completionTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly completionListId = createId('lm-code-editor-completions');
  private diagnosticItems: CodeDiagnostic[] = [];
  private diagnosticToken = 0;
  private diagnosticTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly diagnosticSummaryId = createId('lm-code-editor-diagnostics');
  private pendingEolSelection: { start: number; end: number } | undefined;
  private historyStack: CommandHistory<CodeEditorSnapshot> | undefined;
  private snapshot: CodeEditorSnapshot | undefined;
  private pendingSnapshot: CodeEditorSnapshot | undefined;
  private restoring = false;
  private typing = false;

  constructor() {
    super();
    this.value = '';
    this.language = '';
    this.name = '';
    this.mimeType = '';
    this.file = undefined;
    this.lineNumbers = false;
    this.wrap = false;
    this.indentSize = 2;
    this.tabBehavior = 'indent';
    this.highlighter = undefined;
    this.adapter = '';
    this.adapters = [];
    this.completions = undefined;
    this.completionTriggers = '.';
    this.diagnostics = undefined;
    this.history = false;
  }

  /** Resolved canonical language id. */
  get resolvedLanguage(): string {
    return resolveCodeLanguage(this);
  }

  /** Latest selection information. */
  get selection(): CodeEditorSelection {
    return { ...this.selectionState };
  }

  /** Whether the internal history has a step to undo. */
  get canUndo(): boolean {
    return this.historyStack?.canUndo ?? false;
  }

  /** Whether the internal history has a step to redo. */
  get canRedo(): boolean {
    return this.historyStack?.canRedo ?? false;
  }

  /**
   * Reverts the last recorded edit and restores its value and selection.
   *
   * Does nothing unless {@link history} is enabled.
   */
  undo(): void {
    this.travel(false);
  }

  /**
   * Reapplies the last undone edit and restores its value and selection.
   *
   * Does nothing unless {@link history} is enabled.
   */
  redo(): void {
    this.travel(true);
  }

  /** Forgets every recorded step. */
  clearHistory(): void {
    this.historyStack?.clear();
    this.snapshot = this.currentSnapshot();
    this.pendingSnapshot = undefined;
    this.emitHistory();
  }

  /** Dominant line ending detected in the current value. */
  get lineEnding(): CodeEditorEol {
    return detectCodeEditorEol(this.value);
  }

  /**
   * Rewrites every line ending in the current value.
   *
   * The edit keeps the caret position, marks the editor dirty and emits
   * `lm-input` and `lm-eol-change`. The native textarea still reports `lf` for
   * new lines typed afterwards; the selector is a whole-file conversion.
   */
  setLineEnding(eol: CodeEditorEol): void {
    if (!isCodeEditorEol(eol)) return;

    const previous = this.value;
    const converted = convertCodeEditorEol(previous, eol);

    if (converted !== previous) {
      const textarea = this.textarea;
      const start = textarea?.selectionStart ?? this.selectionState.start;
      const end = textarea?.selectionEnd ?? this.selectionState.end;
      this.pendingEolSelection = {
        start: mapCodeEditorEolOffset(previous, start, 'lf'),
        end: mapCodeEditorEolOffset(previous, end, 'lf'),
      };
      this.value = converted;
      this.dirty = true;
      this.emit('lm-input', { value: converted, dirty: true });
    } else {
      this.pendingEolSelection = undefined;
    }

    this.emit('lm-eol-change', { eol, value: converted });
    this.requestUpdate();
  }

  protected override get busy(): boolean {
    return this.loading || this.engineLoading;
  }

  protected override get message(): string {
    return this.error || this.engineError;
  }

  /** Focuses the built-in textarea or the mounted engine. */
  focus(): void {
    if (this.session) this.session.focus();
    else this.textarea?.focus();
  }

  /** Restores the initial value and clears the dirty state. */
  reset(): void {
    this.value = this.initialValue;
    this.baselineValue = this.initialValue;
    this.dirty = false;
    this.session?.setValue(this.value);
    this.restoring = true;
    this.pendingSnapshot = undefined;
    this.commandHistory?.clear();
    this.snapshot = { value: this.value, start: 0, end: 0 };
    this.emitHistory();
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.restoring = false;
    });
  }

  /** Runs the diagnostic provider immediately and refreshes the overlay. */
  refreshDiagnostics(): void {
    if (this.diagnosticTimer) {
      clearTimeout(this.diagnosticTimer);
      this.diagnosticTimer = undefined;
    }
    void this.requestDiagnostics();
  }

  private get textarea(): HTMLTextAreaElement | null {
    return this.renderRoot.querySelector<HTMLTextAreaElement>('textarea[part~="textarea"]');
  }

  private get highlight(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="highlight"]');
  }

  private get gutterTrack(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="gutter-track"]');
  }

  private get externalAdapter(): CodeEditorAdapter | undefined {
    const id = this.adapter.trim();
    if (!id || id === 'textarea' || id === this.failedAdapter) return undefined;
    return resolveCodeEditorAdapter(id, this.adapters);
  }

  private currentStatus(): CodeEditorStatus {
    return {
      language: this.engineStatus.language ?? this.resolvedLanguage,
      line: this.engineStatus.line ?? this.selectionState.line,
      column: this.engineStatus.column ?? this.selectionState.column,
      message: this.engineStatus.message ?? '',
    };
  }

  protected override shouldRenderStatus(): boolean {
    return true;
  }

  protected override requestSave(): void {
    this.emit('lm-save', { value: this.value });
  }

  protected override renderStatusContent() {
    const status = this.currentStatus();
    const errors = this.countDiagnostics('error');
    const warnings = this.countDiagnostics('warning');
    const indentSize = normalizeIndentSize(this.indentSize);
    const widths = [...new Set([1, 2, 3, 4, 5, 6, 7, 8, indentSize])].sort((a, b) => a - b);

    return html`
      <div class="status-content">
        <span part="status-language" class="status-language"
          >${getCodeLanguageLabel(status.language)}</span
        >
        ${
          status.line > 0
            ? html`<span part="status-position" class="status-position"
                >Ln ${status.line}, Col ${status.column}</span
              >`
            : nothing
        }
        ${
          status.message
            ? html`<span part="status-message" class="status-message">${status.message}</span>`
            : nothing
        }
        ${
          errors > 0
            ? html`<span part="diagnostic-count" class="status-diagnostic" data-severity="error"
                >${msg('Errors', { id: 'codeEditor.errors' })}: ${errors}</span
              >`
            : nothing
        }
        ${
          warnings > 0
            ? html`<span part="diagnostic-count" class="status-diagnostic" data-severity="warning"
                >${msg('Warnings', { id: 'codeEditor.warnings' })}: ${warnings}</span
              >`
            : nothing
        }
        <select
          part="status-eol"
          class="status-eol"
          aria-label=${msg('Line endings', { id: 'codeEditor.eol' })}
          ?disabled=${this.readonly || this.busy || Boolean(this.externalAdapter)}
          @change=${this.handleEolChange}
        >
          <option value="lf" .selected=${this.lineEnding === 'lf'}>LF</option>
          <option value="crlf" .selected=${this.lineEnding === 'crlf'}>CRLF</option>
          <option value="cr" .selected=${this.lineEnding === 'cr'}>CR</option>
        </select>
        <select
          part="status-indent"
          class="status-indent"
          aria-label=${msg('Indentation width', { id: 'codeEditor.indentWidth' })}
          ?disabled=${this.readonly || this.busy || Boolean(this.externalAdapter)}
          @change=${this.handleIndentChange}
        >
          ${widths.map(
            (width) =>
              html`<option value=${String(width)} .selected=${width === indentSize}>
                ${width}
              </option>`,
          )}
        </select>
        ${
          this.dirty
            ? html`<span part="dirty" class="status-dirty"
                ><span aria-hidden="true">●</span
                ><span class="sr-only"
                  >${msg('Unsaved changes', { id: 'codeEditor.dirty' })}</span
                ></span
              >`
            : nothing
        }
        <slot name="status"></slot>
      </div>
    `;
  }

  protected override renderSurface() {
    if (this.externalAdapter) {
      return html`<div part="engine" class="engine"></div>`;
    }

    const language = this.resolvedLanguage;
    const highlighter = this.highlighter ?? resolveCodeHighlighter(language);
    const diagnostics = this.diagnosticItems;
    const overlay = !this.wrap && (Boolean(highlighter) || diagnostics.length > 0);
    const showGutter = this.lineNumbers && !this.wrap;
    const lines = tokenizeCode(this.value, highlighter, language);
    const displayed =
      diagnostics.length > 0
        ? diagnostics.map((diagnostic) => ({
            ...diagnostic,
            start: displayOffset(this.value, diagnostic.start),
            end: displayOffset(this.value, diagnostic.end),
          }))
        : diagnostics;
    const decorated = displayed.length > 0 ? decorateCodeLines(lines, displayed) : lines;
    const errors = this.countDiagnostics('error');
    const summary = this.diagnosticSummary();

    return html`
      <div
        class="code-surface ${showGutter ? 'has-gutter' : 'no-gutter'} ${
          overlay ? 'has-highlight' : ''
        } ${this.wrap ? 'wrap' : ''} ${this.composing ? 'is-composing' : ''}"
      >
        ${
          showGutter
            ? html`<div part="gutter" class="gutter" aria-hidden="true">
                <div part="gutter-track" class="gutter-track">${renderGutter(lines.length)}</div>
              </div>`
            : nothing
        }
        <div
          part="editor"
          class="editor"
          role=${this.completions ? 'combobox' : nothing}
          aria-haspopup=${this.completions ? 'listbox' : nothing}
          aria-expanded=${this.completions ? (this.completionOpen ? 'true' : 'false') : nothing}
          aria-controls=${this.completions ? this.completionListId : nothing}
          aria-label=${
            this.completions
              ? this.label || msg('Code editor', { id: 'codeEditor.label' })
              : nothing
          }
        >
          ${
            overlay
              ? html`<pre
                  part="highlight"
                  class="highlight"
                  aria-hidden="true"
                ><code>${this.renderDecoratedLines(decorated)}</code></pre>`
              : nothing
          }
          <pre class="ssr-fallback" aria-hidden="true">${this.value}</pre>
          <span id=${this.diagnosticSummaryId} class="sr-only" aria-live="polite" aria-atomic="true"
            >${summary}</span
          >
          <textarea
            part="textarea"
            class="textarea"
            .value=${live(this.value)}
            ?readonly=${this.readonly}
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            autocorrect="off"
            wrap=${this.wrap ? 'soft' : 'off'}
            aria-invalid=${errors > 0 ? 'true' : nothing}
            aria-describedby=${summary ? this.diagnosticSummaryId : nothing}
            aria-autocomplete=${this.completions ? 'list' : nothing}
            aria-activedescendant=${
              this.completionOpen && this.completionIndex >= 0
                ? this.completionOptionId(this.completionIndex)
                : nothing
            }
            aria-label=${this.label || msg('Code editor', { id: 'codeEditor.label' })}
            @input=${this.handleInput}
            @beforeinput=${this.handleBeforeInput}
            @change=${this.handleChange}
            @select=${this.handleSelect}
            @keyup=${this.handleKeyup}
            @click=${this.handleClick}
            @keydown=${this.handleEditorKeyDown}
            @blur=${this.handleBlur}
            @scroll=${this.handleScroll}
            @compositionstart=${this.handleCompositionStart}
            @compositionend=${this.handleCompositionEnd}
          ></textarea>
          ${
            this.completions
              ? html`<div
                  part="completion"
                  class="completion"
                  ?hidden=${!this.completionOpen}
                  data-placement=${this.completionAbove ? 'above' : 'below'}
                  style="--lm-completion-left:${this.completionLeft}px;--lm-completion-top:${
                    this.completionTop
                  }px"
                >
                  <ul
                    part="completion-list"
                    class="completion-list"
                    id=${this.completionListId}
                    role="listbox"
                    aria-label=${msg('Completions', { id: 'codeEditor.completions' })}
                    aria-busy=${this.completionPending ? 'true' : 'false'}
                  >
                    ${this.completionItems.map(
                      (item, index) =>
                        html`<li
                          part="completion-option"
                          class="completion-option"
                          id=${this.completionOptionId(index)}
                          role="option"
                          aria-selected=${index === this.completionIndex ? 'true' : 'false'}
                          data-active=${index === this.completionIndex ? '' : nothing}
                          data-kind=${item.kind ?? 'text'}
                          @mouseenter=${() => this.setCompletionIndex(index)}
                          @mousedown=${(event: Event) => this.handleCompletionPointer(event, index)}
                        >
                          <span part="completion-label" class="completion-label"
                            >${item.label}</span
                          >
                          ${
                            item.detail
                              ? html`<span part="completion-detail" class="completion-detail"
                                  >${item.detail}</span
                                >`
                              : nothing
                          }
                        </li>`,
                    )}
                  </ul>
                </div>`
              : nothing
          }
        </div>
      </div>
    `;
  }

  private readonly handleInput = (event: Event): void => {
    const textarea = this.textarea;
    if (!textarea) return;

    const input = event as InputEvent;
    this.typing = input.inputType === 'insertText' && (input.data?.length ?? 0) === 1;
    this.value = textarea.value;
    this.dirty = true;
    this.emit('lm-input', { value: this.value, dirty: true });
    this.updateSelectionFromTextarea();
    if (!this.composing && !this.readonly) this.scheduleCompletions();
  };

  private readonly handleBeforeInput = (): void => {
    this.captureSnapshot();
  };

  private readonly handleEolChange = (event: Event): void => {
    const select = event.currentTarget as HTMLSelectElement | null;
    if (select && isCodeEditorEol(select.value)) this.setLineEnding(select.value);
  };

  private readonly handleIndentChange = (event: Event): void => {
    const select = event.currentTarget as HTMLSelectElement | null;
    if (!select) return;
    const size = normalizeIndentSize(select.value, this.indentSize);
    if (size === this.indentSize) return;
    this.indentSize = size;
    this.emit('lm-indent-change', { size });
  };

  private readonly handleChange = (): void => {
    const textarea = this.textarea;
    if (!textarea) return;
    this.value = textarea.value;
    this.emit('lm-change', { value: this.value });
  };

  private readonly handleSelect = (): void => {
    this.updateSelectionFromTextarea();
    this.closeCompletions();
  };

  private readonly handleKeyup = (): void => {
    this.updateSelectionFromTextarea();
  };

  private readonly handleClick = (): void => {
    this.updateSelectionFromTextarea();
    this.closeCompletions();
  };

  private readonly handleBlur = (): void => {
    this.closeCompletions();
  };

  private readonly handleCompositionStart = (): void => {
    this.composing = true;
    this.closeCompletions();
    this.requestUpdate();
  };

  private readonly handleCompositionEnd = (): void => {
    this.composing = false;
    this.syncScroll();
    this.requestUpdate();
  };

  private readonly handleScroll = (): void => {
    this.syncScroll();
    this.closeCompletions();
  };

  private readonly handleEditorKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || this.readonly) return;

    if (this.history && (event.ctrlKey || event.metaKey) && !event.altKey) {
      const key = event.key.toLowerCase();
      if (key === 'z') {
        event.preventDefault();
        if (event.shiftKey) this.redo();
        else this.undo();
        return;
      }
      if (key === 'y') {
        event.preventDefault();
        this.redo();
        return;
      }
    }

    if (this.completionOpen) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        this.moveCompletion(event.key === 'ArrowDown' ? 1 : -1);
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        if (!event.altKey && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          this.acceptCompletion();
          return;
        }
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeCompletions();
        return;
      }
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
        this.closeCompletions();
      }
    }

    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !this.composing
    ) {
      event.preventDefault();
      this.insertIndentedNewline();
      return;
    }

    const shortcut = resolveEditorShortcut(event, {
      save: false,
      completions: true,
      tabBehavior: this.tabBehavior,
    });

    if (shortcut === 'completions') {
      event.preventDefault();
      this.requestCompletions(true);
      return;
    }

    if (shortcut === 'indent' || shortcut === 'outdent') {
      event.preventDefault();
      if (shortcut === 'indent') this.indentSelection();
      else this.outdentSelection();
    }
  };

  private insertIndentedNewline(): void {
    const textarea = this.textarea;
    if (!textarea) return;

    this.captureSnapshot();
    const start = textarea.selectionStart;
    const indent = indentationForNewLine(textarea.value, start, this.indentSize);
    const text = `\n${indent}`;

    if (!this.insertNativeText(text)) {
      textarea.setRangeText(text, start, textarea.selectionEnd, 'end');
    }
    this.afterProgrammaticEdit(textarea);
  }

  private insertNativeText(text: string): boolean {
    const textarea = this.textarea;
    if (!textarea) return false;
    if (typeof document === 'undefined' || typeof document.execCommand !== 'function') {
      return false;
    }

    textarea.focus();
    try {
      return document.execCommand('insertText', false, text);
    } catch {
      return false;
    }
  }

  private completionOptionId(index: number): string {
    return `${this.completionListId}-option-${index}`;
  }

  private countDiagnostics(severity: CodeDiagnosticSeverity): number {
    return this.diagnosticItems.filter((diagnostic) => diagnostic.severity === severity).length;
  }

  private diagnosticSummary(): string {
    if (this.diagnosticItems.length === 0) return '';

    const counts: string[] = [];
    const errors = this.countDiagnostics('error');
    const warnings = this.countDiagnostics('warning');
    const info = this.countDiagnostics('info');
    if (errors > 0) counts.push(`${msg('Errors', { id: 'codeEditor.errors' })}: ${errors}`);
    if (warnings > 0) {
      counts.push(`${msg('Warnings', { id: 'codeEditor.warnings' })}: ${warnings}`);
    }
    if (info > 0) counts.push(`${msg('Info', { id: 'codeEditor.info' })}: ${info}`);

    const first = this.diagnosticItems[0];
    return first ? `${counts.join('. ')}. ${first.message}` : counts.join('. ');
  }

  private renderDecoratedLines(lines: readonly DecoratedCodeToken[][]) {
    return html`${lines.map(
      (line, index) =>
        html`${line.map(
          (token) =>
            html`<span
              class="token token-${token.type}${
                token.severity ? ` diagnostic diagnostic-${token.severity}` : ''
              }"
              title=${token.severity ? (token.message ?? nothing) : nothing}
              >${token.value}</span
            >`,
        )}${index < lines.length - 1 ? '\n' : ''}`,
    )}`;
  }

  private scheduleDiagnostics(): void {
    this.diagnosticToken += 1;
    if (this.diagnosticTimer) clearTimeout(this.diagnosticTimer);

    if (!this.diagnostics) {
      const hadDiagnostics = this.diagnosticItems.length > 0;
      this.diagnosticItems = [];
      if (hadDiagnostics) {
        this.emit('lm-diagnostic', {
          diagnostics: [],
        } satisfies CodeDiagnosticEventDetail);
        this.requestUpdate();
      }
      return;
    }

    this.diagnosticTimer = setTimeout(() => {
      this.diagnosticTimer = undefined;
      void this.requestDiagnostics();
    }, 150);
  }

  private async requestDiagnostics(): Promise<void> {
    const provider = this.diagnostics;
    if (!provider) return;

    const value = this.value;
    const language = this.resolvedLanguage;
    const token = (this.diagnosticToken += 1);
    let result: readonly CodeDiagnostic[] | Promise<readonly CodeDiagnostic[]>;

    try {
      result = provider({ value, language });
    } catch {
      result = [];
    }

    let items: readonly CodeDiagnostic[];
    try {
      items = await Promise.resolve(result);
    } catch {
      items = [];
    }

    if (
      token !== this.diagnosticToken ||
      value !== this.value ||
      language !== this.resolvedLanguage
    )
      return;

    this.diagnosticItems = normalizeCodeDiagnostics(items, value);
    this.emit('lm-diagnostic', {
      diagnostics: this.diagnosticItems,
    } satisfies CodeDiagnosticEventDetail);
    this.requestUpdate();
  }

  private scheduleCompletions(): void {
    if (!this.completions) return;
    if (this.completionTimer) clearTimeout(this.completionTimer);
    this.completionTimer = setTimeout(() => {
      this.completionTimer = undefined;
      this.requestCompletions(false);
    }, 80);
  }

  private requestCompletions(explicit: boolean): void {
    const provider = this.completions;
    const textarea = this.textarea;
    if (!provider || !textarea || this.readonly) return;

    const value = textarea.value;
    const position = textarea.selectionStart;
    const selected = textarea.selectionStart !== textarea.selectionEnd;
    const { prefix, start } = selected
      ? { prefix: '', start: textarea.selectionStart }
      : completionPrefix(value, position);

    if (!explicit) {
      const previous = value.charAt(position - 1);
      const trigger = previous.length > 0 && this.completionTriggers.includes(previous);
      if (!prefix && !trigger) {
        this.closeCompletions();
        return;
      }
    }

    const token = (this.completionToken += 1);
    const context = { value, position, prefix, language: this.resolvedLanguage };
    let result: CodeCompletionItem[] | Promise<CodeCompletionItem[]>;
    try {
      result = provider(context);
    } catch {
      this.closeCompletions();
      return;
    }

    if (result && typeof (result as Promise<CodeCompletionItem[]>).then === 'function') {
      this.completionPending = true;
      this.requestUpdate();
    }
    void Promise.resolve(result)
      .then((items) => {
        if (token !== this.completionToken) return;
        const area = this.textarea;
        if (!area || area.selectionStart !== position) return;

        const next = normalizeCodeCompletions(filterCodeCompletions(items ?? [], prefix));
        this.completionPending = false;
        if (next.length === 0) {
          this.closeCompletions();
          return;
        }

        this.completionItems = next;
        this.completionIndex = 0;
        this.completionStart = start;
        this.completionEnd = area.selectionEnd;
        this.completionOpen = true;
        this.requestUpdate();
        void this.updateComplete.then(() => this.positionCompletions());
      })
      .catch(() => {
        if (token === this.completionToken) this.closeCompletions();
      });
  }

  private closeCompletions(): void {
    const active =
      this.completionOpen ||
      this.completionPending ||
      this.completionItems.length > 0 ||
      this.completionIndex >= 0 ||
      this.completionTimer !== undefined;
    this.resetCompletions();
    if (active) this.requestUpdate();
  }

  private resetCompletions(): void {
    if (this.completionTimer) {
      clearTimeout(this.completionTimer);
      this.completionTimer = undefined;
    }
    this.completionToken += 1;
    this.completionOpen = false;
    this.completionPending = false;
    this.completionItems = [];
    this.completionIndex = -1;
  }

  private setCompletionIndex(index: number): void {
    if (!this.completionOpen || index === this.completionIndex) return;
    if (index < 0 || index >= this.completionItems.length) return;
    this.completionIndex = index;
    this.requestUpdate();
  }

  private moveCompletion(delta: number): void {
    const count = this.completionItems.length;
    if (count === 0) return;
    const next = (this.completionIndex + delta + count) % count;
    this.setCompletionIndex(next);
  }

  private handleCompletionPointer(event: Event, index: number): void {
    event.preventDefault();
    this.acceptCompletion(index);
  }

  private acceptCompletion(index = this.completionIndex): void {
    const textarea = this.textarea;
    const item = this.completionItems[index];
    if (!textarea || !item) return;

    this.captureSnapshot();
    const fallback = { start: this.completionStart, end: this.completionEnd };
    const range = completionRange(item.range, textarea.value, fallback);
    const insert = item.insertText ?? item.label;

    textarea.focus();
    textarea.setRangeText(insert, range.start, range.end, 'end');
    this.closeCompletions();
    this.afterProgrammaticEdit(textarea);
    this.emit('lm-completion-insert', {
      item,
      value: this.value,
      position: textarea.selectionStart,
    } satisfies CodeCompletionInsertDetail);
  }

  private positionCompletions(): void {
    const textarea = this.textarea;
    const editor = this.renderRoot.querySelector<HTMLElement>('.editor');
    const popup = this.renderRoot.querySelector<HTMLElement>('[part~="completion"]');
    if (!textarea || !editor || !popup || !this.completionOpen) return;

    const coordinates = this.caretCoordinates(textarea, textarea.selectionStart, editor);
    const width = popup.offsetWidth || 240;
    const height = popup.offsetHeight || 120;
    const maxLeft = Math.max(0, editor.clientWidth - width - 4);
    const above = coordinates.top + height + 8 > editor.clientHeight;

    this.completionLeft = Math.max(0, Math.min(coordinates.left, maxLeft));
    this.completionTop = above
      ? Math.max(0, coordinates.top - 6)
      : coordinates.top + coordinates.lineHeight + 2;
    this.completionAbove = above;
    this.requestUpdate();
  }

  private caretCoordinates(
    textarea: HTMLTextAreaElement,
    position: number,
    editor: HTMLElement,
  ): { left: number; top: number; lineHeight: number } {
    const style = getComputedStyle(textarea);
    const lineHeight = Number.parseFloat(style.lineHeight) || 20;
    const mirror = document.createElement('div');
    const copied = [
      'font-family',
      'font-size',
      'font-weight',
      'font-style',
      'letter-spacing',
      'line-height',
      'text-transform',
      'word-spacing',
      'text-indent',
      'padding-top',
      'padding-right',
      'padding-bottom',
      'padding-left',
      'border-top-width',
      'border-right-width',
      'border-bottom-width',
      'border-left-width',
      'box-sizing',
      'tab-size',
    ];

    for (const property of copied)
      mirror.style.setProperty(property, style.getPropertyValue(property));
    mirror.style.position = 'absolute';
    mirror.style.insetBlockStart = '0';
    mirror.style.insetInlineStart = '0';
    mirror.style.inlineSize = `${textarea.clientWidth}px`;
    mirror.style.visibility = 'hidden';
    mirror.style.pointerEvents = 'none';
    mirror.style.overflow = 'hidden';
    mirror.style.whiteSpace = this.wrap ? 'pre-wrap' : 'pre';
    if (this.wrap) mirror.style.overflowWrap = 'anywhere';
    mirror.textContent = textarea.value.slice(0, position);

    const marker = document.createElement('span');
    marker.textContent = '\u200b';
    mirror.append(marker);

    editor.append(mirror);
    const markerRect = marker.getBoundingClientRect();
    const editorRect = editor.getBoundingClientRect();
    mirror.remove();

    return {
      left: markerRect.left - editorRect.left - textarea.scrollLeft,
      top: markerRect.top - editorRect.top - textarea.scrollTop,
      lineHeight:
        Number.parseFloat(style.lineHeight) || markerRect.bottom - markerRect.top || lineHeight,
    };
  }

  private updateSelectionFromTextarea(): void {
    const textarea = this.textarea;
    if (!textarea) return;
    this.setSelection(textarea.value, textarea.selectionStart, textarea.selectionEnd);
  }

  private setSelection(value: string, start: number, end: number): void {
    const safeStart = Math.max(0, Math.min(start, value.length));
    const safeEnd = Math.max(safeStart, Math.min(end, value.length));
    const before = value.slice(0, safeStart);
    const line = before.split('\n').length;
    const lastBreak = before.lastIndexOf('\n');

    this.selectionState = {
      start: safeStart,
      end: safeEnd,
      line,
      column: safeStart - lastBreak,
    };
    this.emit('lm-selection-change', this.selectionState);
    this.requestUpdate();
  }

  private get commandHistory(): CommandHistory<CodeEditorSnapshot> | undefined {
    if (!this.history) return undefined;
    this.historyStack ??= new CommandHistory<CodeEditorSnapshot>({
      coalesce: (previous, next) => {
        const left = previous as CodeEditorHistoryEntry;
        const right = next as CodeEditorHistoryEntry;
        return (
          left.typing === true &&
          right.typing === true &&
          (right.at ?? 0) - (left.at ?? 0) <= TYPING_WINDOW
        );
      },
    });
    return this.historyStack;
  }

  private currentSnapshot(): CodeEditorSnapshot {
    return { value: this.value, start: this.selectionState.start, end: this.selectionState.end };
  }

  private captureSnapshot(): void {
    const textarea = this.textarea;
    if (!textarea || !this.commandHistory) return;
    this.pendingSnapshot = {
      value: textarea.value,
      start: textarea.selectionStart,
      end: textarea.selectionEnd,
    };
  }

  private recordHistory(): void {
    const history = this.commandHistory;
    if (!history) return;

    const next = this.currentSnapshot();
    const previous = this.pendingSnapshot ?? this.snapshot;
    this.pendingSnapshot = undefined;
    this.snapshot = next;
    if (!previous || previous.value === next.value) return;

    const now = Date.now();
    const entry: CodeEditorHistoryEntry = {
      label: this.typing ? 'type' : 'edit',
      typing: this.typing,
      at: now,
      apply: () => next,
      revert: () => previous,
    };
    this.typing = false;
    history.execute(entry, previous);
    this.emitHistory();
  }

  private travel(forward: boolean): void {
    const history = this.commandHistory;
    if (!history) return;

    const current = this.snapshot ?? this.currentSnapshot();
    const next = forward ? history.redo(current) : history.undo(current);
    if (next === current) return;

    this.restoreSnapshot(next);
    this.emitHistory();
  }

  private restoreSnapshot(snapshot: CodeEditorSnapshot): void {
    this.restoring = true;
    this.pendingSnapshot = undefined;
    this.snapshot = snapshot;
    this.value = snapshot.value;
    this.dirty = this.value !== this.baselineValue;
    this.emit('lm-input', { value: this.value, dirty: this.dirty });
    this.requestUpdate();
    void this.updateComplete.then(() => {
      this.restoring = false;
      this.setSelection(
        this.value,
        Math.min(snapshot.start, this.value.length),
        Math.min(snapshot.end, this.value.length),
      );
    });
  }

  private emitHistory(): void {
    this.emit('lm-history-change', {
      canUndo: this.canUndo,
      canRedo: this.canRedo,
    } satisfies CodeEditorHistoryEventDetail);
  }

  private syncStatusSelects(): void {
    const root = this.renderRoot;
    const eol = root.querySelector<HTMLSelectElement>('select[part~="status-eol"]');
    if (eol && eol.value !== this.lineEnding) eol.value = this.lineEnding;

    const indent = root.querySelector<HTMLSelectElement>('select[part~="status-indent"]');
    const size = String(normalizeIndentSize(this.indentSize));
    if (indent && indent.value !== size) indent.value = size;
  }

  private indentSelection(): void {
    const textarea = this.textarea;
    if (!textarea) return;

    this.captureSnapshot();
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const indent = ' '.repeat(normalizeIndentSize(this.indentSize));

    if (start === end) {
      textarea.setRangeText(indent, start, start, 'end');
    } else {
      const selected = textarea.value.slice(start, end);
      const next = selected
        .split('\n')
        .map((line) => `${indent}${line}`)
        .join('\n');
      textarea.setRangeText(next, start, end, 'select');
    }

    this.afterProgrammaticEdit(textarea);
  }

  private outdentSelection(): void {
    const textarea = this.textarea;
    if (!textarea) return;

    const value = textarea.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const pattern = new RegExp(`^ {1,${normalizeIndentSize(this.indentSize)}}`);

    this.captureSnapshot();
    if (start === end) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const match = pattern.exec(value.slice(lineStart));
      if (!match) return;
      const remove = match[0].length;
      textarea.setRangeText('', lineStart, lineStart + remove, 'end');
    } else {
      const selected = value.slice(start, end);
      const next = selected
        .split('\n')
        .map((line) => line.replace(pattern, ''))
        .join('\n');
      textarea.setRangeText(next, start, end, 'select');
    }

    this.afterProgrammaticEdit(textarea);
  }

  private afterProgrammaticEdit(textarea: HTMLTextAreaElement): void {
    const changed = this.value !== textarea.value;
    this.value = textarea.value;
    if (changed) {
      this.dirty = true;
      this.emit('lm-input', { value: this.value, dirty: true });
    }
    this.updateSelectionFromTextarea();
  }

  private syncScroll(): void {
    const textarea = this.textarea;
    if (!textarea) return;

    const highlight = this.highlight;
    if (highlight) {
      highlight.style.transform = `translate(${-textarea.scrollLeft}px, ${-textarea.scrollTop}px)`;
    }

    const gutter = this.gutterTrack;
    if (gutter) {
      gutter.style.transform = `translateY(${-textarea.scrollTop}px)`;
    }
  }

  private createAdapterContext(host: HTMLElement): CodeEditorAdapterContext {
    return {
      host,
      value: this.value,
      language: this.resolvedLanguage,
      label: this.label || msg('Code editor', { id: 'codeEditor.label' }),
      readOnly: this.readonly,
      emitInput: (value, selection) => {
        this.value = value;
        this.dirty = true;
        this.emit('lm-input', { value, dirty: true });
        if (selection) this.setSelection(value, selection.start, selection.end);
        this.requestUpdate();
      },
      emitChange: (value) => {
        this.value = value;
        this.emit('lm-change', { value });
      },
      requestSave: () => this.requestSave(),
      updateStatus: (status) => {
        this.engineStatus = { ...this.engineStatus, ...status };
        this.requestUpdate();
      },
    };
  }

  private async setupExternal(): Promise<void> {
    const adapter = this.externalAdapter;
    if (!adapter) {
      this.destroySession();
      return;
    }

    const host = this.renderRoot.querySelector<HTMLElement>('[part~="engine"]');
    if (!host) return;
    if (this.session && this.sessionAdapterId === adapter.id && this.sessionHost === host) return;
    if (this.pendingAdapterId === adapter.id) return;

    this.destroySession();
    this.pendingAdapterId = adapter.id;
    const token = (this.adapterToken += 1);
    this.engineLoading = true;
    this.requestUpdate();

    try {
      const session = await adapter.mount(host, this.createAdapterContext(host));
      if (token !== this.adapterToken) {
        session.destroy();
        return;
      }

      this.session = session;
      this.sessionAdapterId = adapter.id;
      this.sessionHost = host;
      this.pendingAdapterId = '';
      this.engineLoading = false;
      this.engineError = '';
      this.failedAdapter = '';
      session.setValue(this.value);
      session.setReadOnly(this.readonly);
      this.requestUpdate();
    } catch {
      if (token !== this.adapterToken) return;
      this.pendingAdapterId = '';
      this.engineLoading = false;
      this.failedAdapter = adapter.id;
      this.engineError = msg('Editor engine unavailable', {
        id: 'codeEditor.engineUnavailable',
      });
      this.emit('lm-error', { adapter: adapter.id });
      this.requestUpdate();
    }
  }

  private destroySession(): void {
    this.adapterToken += 1;
    this.session?.destroy();
    this.session = undefined;
    this.sessionAdapterId = '';
    this.sessionHost = undefined;
    this.pendingAdapterId = '';
    this.engineLoading = false;
    this.engineStatus = {};
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disconnectToken += 1;
    if (this.hasUpdated) this.scheduleDiagnostics();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resetCompletions();
    if (this.diagnosticTimer) {
      clearTimeout(this.diagnosticTimer);
      this.diagnosticTimer = undefined;
    }
    this.diagnosticToken += 1;
    const token = (this.disconnectToken += 1);
    queueMicrotask(() => {
      if (token === this.disconnectToken && !this.isConnected) this.destroySession();
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has('adapter') && this.adapter.trim() !== this.failedAdapter) {
      this.failedAdapter = '';
      this.engineError = '';
      this.engineStatus = {};
    }
    if (
      (changed.has('completions') && !this.completions) ||
      (changed.has('adapter') && this.adapter.trim() !== '')
    ) {
      this.resetCompletions();
    }
  }

  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    this.setAttribute('data-ready', '');
    this.initialValue = this.value;
    this.baselineValue = this.value;
    this.initialized = true;
    this.dirty = false;
    this.updateSelectionFromTextarea();
    this.snapshot = this.currentSnapshot();
    this.syncScroll();
    void this.setupExternal();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.syncStatusSelects();

    if (changed.has('history')) {
      if (!this.history) this.historyStack = undefined;
      this.typing = false;
      this.pendingSnapshot = undefined;
      this.snapshot = this.currentSnapshot();
      this.emitHistory();
    }

    if (this.initialized) {
      if (changed.has('value') && this.history && !this.restoring) this.recordHistory();
      if (changed.has('dirty') && !this.dirty) {
        this.baselineValue = this.value;
      } else if (changed.has('value') && !this.dirty && this.value !== this.baselineValue) {
        this.dirty = true;
      }
    }

    if (changed.has('value') && this.session && this.session.getValue() !== this.value) {
      this.session.setValue(this.value);
    }
    if (changed.has('readonly')) this.session?.setReadOnly(this.readonly);

    const adapterId = this.adapter.trim();
    if (adapterId && adapterId !== 'textarea' && !this.externalAdapter) {
      if (!this.engineError) {
        this.engineError = msg('Editor engine unavailable', {
          id: 'codeEditor.engineUnavailable',
        });
        this.emit('lm-error', { adapter: adapterId });
        this.requestUpdate();
      }
    } else if (this.externalAdapter) {
      this.engineError = '';
      void this.setupExternal();
    } else {
      this.destroySession();
    }

    if (
      changed.has('value') ||
      changed.has('diagnostics') ||
      changed.has('language') ||
      changed.has('name') ||
      changed.has('mimeType') ||
      changed.has('file')
    ) {
      this.scheduleDiagnostics();
    }

    if (this.pendingEolSelection) {
      const selection = this.pendingEolSelection;
      this.pendingEolSelection = undefined;
      const textarea = this.textarea;
      if (textarea) {
        const start = Math.min(selection.start, textarea.value.length);
        const end = Math.min(selection.end, textarea.value.length);
        textarea.selectionStart = start;
        textarea.selectionEnd = end;
        this.updateSelectionFromTextarea();
      }
    }

    this.syncScroll();
  }
}

defineElement('lm-code-editor', LmCodeEditor);

declare global {
  interface HTMLElementTagNameMap {
    'lm-code-editor': LmCodeEditor;
  }
}
