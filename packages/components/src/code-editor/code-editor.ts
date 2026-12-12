import { html, nothing, type PropertyValues } from 'lit';
import { live } from 'lit/directives/live.js';
import { defineElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { EditorShellElement } from '../editor/editor-shell.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';
import { getCodeLanguageLabel, resolveCodeLanguage } from '../code/language.js';
import { renderGutter, renderTokenLines, tokenizeCode } from '../code/surface.js';
import { resolveCodeHighlighter, type CodeHighlighter } from '../code/tokens.js';
import { codeTokenStyles } from '../code/token.styles.js';
import {
  resolveCodeEditorAdapter,
  type CodeEditorAdapter,
  type CodeEditorAdapterContext,
  type CodeEditorSelection,
  type CodeEditorSession,
  type CodeEditorStatus,
} from './adapters.js';
import { codeEditorStyles } from './code-editor.styles.js';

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
 * @part status - Status row.
 * @part status-language - Resolved language label.
 * @part status-position - Line and column.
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
  }

  /** Resolved canonical language id. */
  get resolvedLanguage(): string {
    return resolveCodeLanguage(this);
  }

  /** Latest selection information. */
  get selection(): CodeEditorSelection {
    return { ...this.selectionState };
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
    this.requestUpdate();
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
    const overlay = Boolean(highlighter) && !this.wrap;
    const showGutter = this.lineNumbers && !this.wrap;
    const lines = tokenizeCode(this.value, highlighter, language);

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
        <div part="editor" class="editor">
          ${
            overlay
              ? html`<pre
                  part="highlight"
                  class="highlight"
                  aria-hidden="true"
                ><code>${renderTokenLines(lines)}</code></pre>`
              : nothing
          }
          <pre class="ssr-fallback" aria-hidden="true">${this.value}</pre>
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
            aria-label=${this.label || msg('Code editor', { id: 'codeEditor.label' })}
            @input=${this.handleInput}
            @change=${this.handleChange}
            @select=${this.handleSelect}
            @keyup=${this.handleSelect}
            @click=${this.handleSelect}
            @keydown=${this.handleEditorKeyDown}
            @scroll=${this.handleScroll}
            @compositionstart=${this.handleCompositionStart}
            @compositionend=${this.handleCompositionEnd}
          ></textarea>
        </div>
      </div>
    `;
  }

  private readonly handleInput = (): void => {
    const textarea = this.textarea;
    if (!textarea) return;

    this.value = textarea.value;
    this.dirty = true;
    this.emit('lm-input', { value: this.value, dirty: true });
    this.updateSelectionFromTextarea();
  };

  private readonly handleChange = (): void => {
    const textarea = this.textarea;
    if (!textarea) return;
    this.value = textarea.value;
    this.emit('lm-change', { value: this.value });
  };

  private readonly handleSelect = (): void => {
    this.updateSelectionFromTextarea();
  };

  private readonly handleCompositionStart = (): void => {
    this.composing = true;
    this.requestUpdate();
  };

  private readonly handleCompositionEnd = (): void => {
    this.composing = false;
    this.syncScroll();
    this.requestUpdate();
  };

  private readonly handleScroll = (): void => {
    this.syncScroll();
  };

  private readonly handleEditorKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || this.readonly) return;
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
    if (this.tabBehavior === 'focus') return;

    event.preventDefault();
    if (event.shiftKey) this.outdentSelection();
    else this.indentSelection();
  };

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

  private indentSelection(): void {
    const textarea = this.textarea;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const indent = ' '.repeat(this.indentSize);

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
    const pattern = new RegExp(`^ {1,${this.indentSize}}`);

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
    this.value = textarea.value;
    this.dirty = true;
    this.emit('lm-input', { value: this.value, dirty: true });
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
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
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
  }

  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    this.setAttribute('data-ready', '');
    this.initialValue = this.value;
    this.baselineValue = this.value;
    this.initialized = true;
    this.dirty = false;
    this.updateSelectionFromTextarea();
    this.syncScroll();
    void this.setupExternal();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);

    if (this.initialized) {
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

    this.syncScroll();
  }
}

defineElement('lm-code-editor', LmCodeEditor);

declare global {
  interface HTMLElementTagNameMap {
    'lm-code-editor': LmCodeEditor;
  }
}
