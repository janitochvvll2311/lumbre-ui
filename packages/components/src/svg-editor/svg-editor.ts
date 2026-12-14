import { html } from 'lit';
import { defineElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { EditorShellElement } from '../editor/editor-shell.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';
import '../code-editor/code-editor.js';
import '../image-preview/image-preview.js';
import { sanitizeSvgMarkup, svgDataUrl } from './svg-sanitizer.js';
import { svgEditorStyles } from './svg-editor.styles.js';

/**
 * An SVG source editor composed from `lm-code-editor` and a lateral
 * `lm-image-preview` panel.
 *
 * The code editor edits plain XML/SVG markup with line numbers and syntax
 * highlighting. The preview receives a sanitized copy as an image data URL, so
 * scripts, foreign objects, event handlers, inline styles and external
 * references never reach the active document. The panel shows transparency
 * and metadata. The host owns persistence through `lm-save`.
 *
 * @summary SVG source editor with lateral sanitized image preview.
 *
 * @customElement lm-svg-editor
 *
 * @part surface - The split editor and preview workspace.
 * @part source - Wrapper for the composed `lm-code-editor`.
 * @part preview - Lateral preview panel wrapper.
 *
 * @fires lm-input - Emitted on every edit. Detail: `{ value }`.
 * @fires lm-change - Emitted when the code editor commits. Detail: `{ value }`.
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

  private handleInput = (event: Event): void => {
    const value = (event as CustomEvent<{ value?: string }>).detail?.value ?? this.value;
    if (value === this.value) return;
    this.value = value;
    this.dirty = true;
    this.emit('lm-input', { value });
  };

  private handleChange = (event: Event): void => {
    const value = (event as CustomEvent<{ value?: string }>).detail?.value ?? this.value;
    this.emit('lm-change', { value });
  };

  protected override renderSurface() {
    const sanitized = sanitizeSvgMarkup(this.value);
    const preview = sanitized ? svgDataUrl(sanitized) : '';
    const bytes = new TextEncoder().encode(this.value).length;
    const alt = this.label || msg('SVG preview', { id: 'svgEditor.preview' });
    return html`<div part="surface" class="workspace">
      <div part="source" class="editor-pane">
        <lm-code-editor
          .value=${this.value}
          language="xml"
          line-numbers
          ?readonly=${this.readonly}
          .saveShortcut=${false}
          @lm-input=${this.handleInput}
          @lm-change=${this.handleChange}
        ></lm-code-editor>
      </div>
      <div part="preview" class="preview-pane">
        <lm-image-preview
          .src=${preview}
          alt=${alt}
          name=${this.label || 'SVG'}
          type="image/svg+xml"
          .size=${bytes}
          checkerboard
        ></lm-image-preview>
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
