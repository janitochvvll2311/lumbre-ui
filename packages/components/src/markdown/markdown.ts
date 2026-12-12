import { html, nothing, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import '../code/code.js';
import type { MarkdownBlock, MarkdownParser } from './ast.js';
import { markdownParser } from './parser.js';
import { renderMarkdown } from './render.js';
import { markdownStyles } from './markdown.styles.js';

/**
 * A safe Markdown preview rendered from a neutral AST.
 *
 * L1 supports paragraphs, ATX headings, fenced code, nested blockquotes,
 * ordered and unordered lists, thematic breaks, inline code, emphasis, links,
 * images, autolinks, entities and hard/soft breaks. Raw HTML is rendered as
 * text; links and images use a protocol allowlist. Fenced code uses `lm-code`.
 * Set `parser` to replace the built-in L1 parser with another AST producer.
 *
 * @summary Safe Markdown preview with a pluggable parser.
 *
 * @customElement lm-markdown
 *
 * @part base - The preview wrapper.
 * @part content - The rendered document.
 * @part code - A fenced code block rendered with `lm-code`.
 * @part inline-code - An inline code span.
 * @part fallback - Raw source shown when a custom parser throws.
 *
 * @cssprop --lm-markdown-gap - Paragraph and block spacing.
 * @cssprop --lm-markdown-heading-gap - Space above headings.
 * @cssprop --lm-markdown-code-bg - Inline and fenced code background.
 * @cssprop --lm-markdown-quote-border - Blockquote accent border.
 *
 * @fires lm-error - Emitted when a custom parser throws. The source is shown as a safe fallback.
 */
export class LmMarkdown extends LumbreElement {
  static styles = markdownStyles;

  static properties = {
    markdown: { type: String },
    parser: { attribute: false },
    label: { type: String },
  };

  /** Markdown source. */
  declare markdown: string;
  /** Parser override. Defaults to the built-in L1 parser. */
  declare parser: MarkdownParser | undefined;
  /** Accessible name for the preview region. */
  declare label: string;

  private blocks: MarkdownBlock[] = [];
  private parseError = false;

  constructor() {
    super();
    this.markdown = '';
    this.parser = markdownParser;
    this.label = '';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (this.hasUpdated && !changed.has('markdown') && !changed.has('parser')) return;

    try {
      this.blocks = (this.parser ?? markdownParser).parse(this.markdown);
      this.parseError = false;
    } catch (error) {
      this.blocks = [];
      this.parseError = true;
      this.emit('lm-error', { error });
    }
  }

  protected render() {
    return html`
      <div
        part="base"
        class="base"
        role=${this.label ? 'region' : nothing}
        aria-label=${this.label || nothing}
      >
        <div part="content" class="content">
          ${
            this.parseError
              ? html`<pre part="fallback" class="fallback">${this.markdown}</pre>`
              : renderMarkdown(this.blocks)
          }
        </div>
      </div>
    `;
  }
}

defineElement('lm-markdown', LmMarkdown);

declare global {
  interface HTMLElementTagNameMap {
    'lm-markdown': LmMarkdown;
  }
}
