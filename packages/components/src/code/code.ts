import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import '../scrollbar/scrollbar.js';
import { getCodeLanguageLabel, resolveCodeLanguage, type CodeLanguageSource } from './language.js';
import { renderCodeSurface, tokenizeCode } from './surface.js';
import { resolveCodeHighlighter, type CodeHighlighter, type CodeLine } from './tokens.js';
import { codeStyles } from './code.styles.js';
import { codeTokenStyles } from './token.styles.js';

/**
 * A read-only code block with language detection, optional highlighting and
 * copy support.
 *
 * It is presentational: it never reads the file, never executes code and does
 * not load a highlighter by itself. Language metadata resolves from `language`,
 * `name`, `mimeType` or `file`; without a registered highlighter the source is
 * rendered as plain text. The code itself is a property, not an attribute.
 *
 * @summary Read-only code block with a pluggable highlighter.
 *
 * @customElement lm-code
 *
 * @part base - The code surface and header.
 * @part header - Language and copy controls.
 * @part language - The resolved language label.
 * @part copy - The copy button.
 * @part scroller - The scroll container.
 * @part body - The gutter and code wrapper.
 * @part gutter - The line-number gutter.
 * @part line-number - One line number.
 * @part pre - The code preformatted element.
 * @part code - The code element.
 *
 * @cssprop --lm-code-bg - Surface background.
 * @cssprop --lm-code-fg - Code text color.
 * @cssprop --lm-code-border - Surface border color.
 * @cssprop --lm-code-radius - Surface corner radius.
 * @cssprop --lm-code-font - Code font family.
 * @cssprop --lm-code-font-size - Code font size.
 * @cssprop --lm-code-line-height - Code line height.
 * @cssprop --lm-code-padding - Code padding.
 * @cssprop --lm-code-tab-size - Tab size.
 * @cssprop --lm-code-gutter-fg - Line-number color.
 * @cssprop --lm-code-gutter-bg - Line-number background.
 * @cssprop --lm-code-header-bg - Header background.
 * @cssprop --lm-code-header-fg - Header text color.
 * @cssprop --lm-code-keyword - Keyword color.
 * @cssprop --lm-code-type - Type color.
 * @cssprop --lm-code-string - String color.
 * @cssprop --lm-code-comment - Comment color.
 * @cssprop --lm-code-number - Number color.
 * @cssprop --lm-code-boolean - Boolean color.
 * @cssprop --lm-code-function - Function color.
 * @cssprop --lm-code-property - Property color.
 * @cssprop --lm-code-operator - Operator color.
 * @cssprop --lm-code-punctuation - Punctuation color.
 * @cssprop --lm-code-tag - Tag color.
 * @cssprop --lm-code-attribute - Attribute color.
 * @cssprop --lm-code-constant - Constant color.
 * @cssprop --lm-code-variable - Variable color.
 * @cssprop --lm-code-regex - Regular expression color.
 * @cssprop --lm-code-inserted - Inserted diff line color.
 * @cssprop --lm-code-deleted - Deleted diff line color.
 * @cssprop --lm-code-meta - Metadata color.
 *
 * @fires lm-copy - Emitted after a successful copy. `detail.text` is the source.
 * @fires lm-copy-error - Emitted when copying fails. `detail.text` is the source.
 */
export class LmCode extends LumbreElement {
  static styles = [codeTokenStyles, codeStyles];

  static properties = {
    code: { attribute: false },
    language: { type: String },
    name: { type: String },
    mimeType: { attribute: 'mime-type', type: String },
    file: { attribute: false },
    lineNumbers: { attribute: 'line-numbers', type: Boolean, reflect: true },
    wrap: { type: Boolean, reflect: true },
    copy: { type: Boolean, reflect: true },
    label: { type: String },
    highlighter: { attribute: false },
  };

  /** Source code to render. */
  declare code: string;
  /** Explicit language id or alias. */
  declare language: string;
  /** File name used for language detection. */
  declare name: string;
  /** MIME type used for language detection. */
  declare mimeType: string;
  /** File used for name and MIME detection only. Its contents are never read. */
  declare file: File | undefined;
  /** Shows a line-number gutter. Hidden automatically when `wrap` is set. */
  declare lineNumbers: boolean;
  /** Wraps long lines. Line numbers are hidden while wrapping. */
  declare wrap: boolean;
  /** Shows the copy button. */
  declare copy: boolean;
  /** Accessible name for the scroll region. */
  declare label: string;
  /** Instance highlighter override. */
  declare highlighter: CodeHighlighter | undefined;

  private copied = false;
  private copyTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.code = '';
    this.language = '';
    this.name = '';
    this.mimeType = '';
    this.file = undefined;
    this.lineNumbers = false;
    this.wrap = false;
    this.copy = false;
    this.label = '';
    this.highlighter = undefined;
    enableLocaleUpdates(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.clearCopyTimer();
  }

  /** Resolved canonical language id. */
  get resolvedLanguage(): string {
    return resolveCodeLanguage(this as CodeLanguageSource);
  }

  private clearCopyTimer(): void {
    if (this.copyTimer !== undefined) {
      clearTimeout(this.copyTimer);
      this.copyTimer = undefined;
    }
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('code') && this.copied) {
      this.clearCopyTimer();
      this.copied = false;
    }
  }

  private readonly handleCopy = async (): Promise<void> => {
    try {
      await writeClipboard(this.code);
      this.copied = true;
      this.emit('lm-copy', { text: this.code });
      this.clearCopyTimer();
      this.copyTimer = setTimeout(() => {
        this.copyTimer = undefined;
        this.copied = false;
        this.requestUpdate();
      }, 2000);
      this.requestUpdate();
    } catch {
      this.copied = false;
      this.emit('lm-copy-error', { text: this.code });
    }
  };

  private lines(): CodeLine[] {
    const language = this.resolvedLanguage;
    return tokenizeCode(this.code, this.highlighter ?? resolveCodeHighlighter(language), language);
  }

  protected render() {
    const language = this.resolvedLanguage;
    const lines = this.lines();
    const showLineNumbers = this.lineNumbers && !this.wrap;
    const { gutter, content } = renderCodeSurface(lines, showLineNumbers);
    const showHeader = this.copy || language !== 'plaintext';
    const copyLabel = this.copied
      ? msg('Copied', { id: 'code.copied' })
      : msg('Copy code', { id: 'code.copy' });

    return html`
      <div part="base" class="base">
        ${
          showHeader
            ? html`<div part="header" class="header">
                <span part="language" class="language">${getCodeLanguageLabel(language)}</span>
                ${
                  this.copy
                    ? html`<button
                        part="copy"
                        class="copy"
                        type="button"
                        aria-label=${copyLabel}
                        @click=${this.handleCopy}
                      >
                        ${
                          this.copied
                            ? msg('Copied', { id: 'code.copied' })
                            : msg('Copy', { id: 'code.copyButton' })
                        }
                      </button>`
                    : nothing
                }
              </div>`
            : nothing
        }
        <lm-scrollbar part="scroller" class="scroller" label=${this.label}>
          <div part="body" class="body ${showLineNumbers ? 'has-line-numbers' : ''}">
            ${
              gutter !== nothing
                ? html`<div part="gutter" class="gutter" aria-hidden="true">${gutter}</div>`
                : nothing
            }
            <pre part="pre" class="pre"><code part="code" class="code">${content}</code></pre>
          </div>
        </lm-scrollbar>
      </div>
    `;
  }
}

async function writeClipboard(text: string): Promise<void> {
  const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard;
  if (clipboard?.writeText) {
    await clipboard.writeText(text);
    return;
  }

  if (typeof document === 'undefined') throw new Error('Clipboard unavailable');

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  area.style.pointerEvents = 'none';
  document.body.append(area);
  area.select();

  try {
    if (!document.execCommand('copy')) throw new Error('Copy failed');
  } finally {
    area.remove();
  }
}

defineElement('lm-code', LmCode);

declare global {
  interface HTMLElementTagNameMap {
    'lm-code': LmCode;
  }
}
