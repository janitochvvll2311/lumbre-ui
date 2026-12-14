import { html } from 'lit';
import { defineElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { EditorShellElement } from '../editor/editor-shell.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';
import { sanitizeSvgMarkup, svgDataUrl } from './svg-sanitizer.js';
import { svgEditorStyles } from './svg-editor.styles.js';

/**
 * An SVG source editor with a sanitized live preview.
 *
 * The textarea edits plain SVG markup. The preview renders a sanitized copy as
 * an image data URL, so scripts, foreign objects, event handlers, inline
 * styles and external references never reach the active document. The host
 * owns persistence through `lm-save`.
 *
 * @summary SVG source editor with sanitized preview.
 *
 * @customElement lm-svg-editor
 *
 * @part surface - The split source and preview workspace.
 * @part source - The SVG textarea.
 * @part preview - The preview pane.
 * @part preview-image - The sanitized SVG image.
 * @part preview-empty - Empty or fully stripped preview message.
 *
 * @cssprop --lm-code-font - Source font family.
 * @cssprop --lm-code-font-size - Source font size.
 * @cssprop --lm-code-line-height - Source line height.
 *
 * @fires lm-input - Emitted on every edit. Detail: `{ value }`.
 * @fires lm-change - Emitted when the textarea commits. Detail: `{ value }`.
 * @fires lm-save - Emitted on Ctrl/Cmd+S. Detail: `{ value }`.
 */
export class LmSvgEditor extends EditorShellElement {
  static styles = [editorShellStyles, svgEditorStyles];

  static properties = {
    ...EditorShellElement.properties,
    value: { type: String },
  };

  /** SVG source markup. */
  declare value: string;

  constructor() {
    super();
    this.value = '';
  }

  protected override requestSave(): void {
    this.emit('lm-save', { value: this.value });
  }

  protected override renderSurface() {
    const sanitized = sanitizeSvgMarkup(this.value);
    const preview = sanitized ? svgDataUrl(sanitized) : '';
    return html`<div part="surface" class="workspace">
      <div class="source-wrap">
        <textarea
          part="source"
          class="source"
          spellcheck="false"
          autocomplete="off"
          aria-label=${msg('SVG source', { id: 'svgEditor.source' })}
          .value=${this.value}
          ?readOnly=${this.readonly}
          @input=${(event: Event) => {
            const value = (event.target as HTMLTextAreaElement).value;
            this.value = value;
            this.dirty = true;
            this.emit('lm-input', { value });
          }}
          @change=${(event: Event) => {
            this.emit('lm-change', { value: (event.target as HTMLTextAreaElement).value });
          }}
        ></textarea>
      </div>
      <div part="preview" class="preview">
        ${
          preview
            ? html`<img
                part="preview-image"
                class="preview-image"
                src=${preview}
                alt=${this.label || msg('SVG preview', { id: 'svgEditor.preview' })}
              />`
            : html`<p part="preview-empty" class="preview-empty">
                ${msg('Nothing to preview', { id: 'svgEditor.empty' })}
              </p>`
        }
      </div>
    </div>`;
  }
}

defineElement('lm-svg-editor', LmSvgEditor);

declare global {
  interface HTMLElementTagNameMap {
    'lm-svg-editor': LmSvgEditor;
  }
}
