import { defineElement } from '@lumbre-ui/core';
import { EditorShellElement } from './editor-shell.js';
import { editorShellStyles } from './editor-shell.styles.js';
import { editorStyles } from './editor.styles.js';

/**
 * A thin editor host that provides chrome, state and a save intent without a
 * value model or an editing engine.
 *
 * Use it to embed a custom surface such as Monaco, CodeMirror or a canvas. For
 * text and code editing use `lm-code-editor`; for image editing a future
 * specialized editor will share the same shell. The element does not read,
 * persist or serialize anything: the application mounts the surface, updates
 * `dirty`, and persists on `lm-save`.
 *
 * @summary Thin editor host for custom surfaces.
 *
 * @customElement lm-editor
 *
 * @slot header - Optional title or heading content.
 * @slot toolbar - Optional actions above the surface.
 * @slot surface - The custom editing surface.
 * @slot status - Optional status text.
 * @slot actions - Optional actions aligned to the end of the header.
 *
 * @part base - The editor surface and chrome wrapper.
 * @part header - Header row.
 * @part toolbar - Toolbar row.
 * @part surface - The editing surface.
 * @part loading - Loading overlay.
 * @part message - Error message.
 * @part status - Status row.
 *
 * @cssprop --lm-editor-bg - Editor background.
 * @cssprop --lm-editor-fg - Editor text color.
 * @cssprop --lm-editor-border - Border color.
 * @cssprop --lm-editor-radius - Corner radius.
 * @cssprop --lm-editor-font - Font family.
 * @cssprop --lm-editor-min-block - Minimum editor height.
 * @cssprop --lm-editor-header-bg - Header background.
 * @cssprop --lm-editor-toolbar-bg - Toolbar background.
 * @cssprop --lm-editor-status-bg - Status background.
 * @cssprop --lm-editor-status-fg - Status text color.
 * @cssprop --lm-editor-padding - Padding around the custom surface.
 *
 * @fires lm-save - Emitted on Ctrl/Cmd+S when `saveShortcut` is enabled.
 */
export class LmEditor extends EditorShellElement {
  static styles = [editorShellStyles, editorStyles];
  static properties = { ...EditorShellElement.properties };
}

defineElement('lm-editor', LmEditor);

declare global {
  interface HTMLElementTagNameMap {
    'lm-editor': LmEditor;
  }
}
