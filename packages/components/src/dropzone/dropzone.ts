import { html, type PropertyValues } from 'lit';
import { defineElement, DropzoneController, LumbreElement, type DropResult } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { dropzoneStyles } from './dropzone.styles.js';

/**
 * A visual drop area for files, links, text, HTML and custom drag payloads.
 *
 * It wraps `DropzoneController` and stays payload-agnostic: listen to `lm-drop`
 * and inspect `detail.payload` to decide what to do with files, links or
 * application-specific data. The host gets `data-drop-active` while a valid
 * drag is over it.
 *
 * @summary Accessible drop area for files and arbitrary drag payloads.
 *
 * @customElement lm-dropzone
 *
 * @slot - Drop area content. A localized hint is shown when empty.
 *
 * @part base - The drop surface.
 *
 * @cssprop --lm-dropzone-padding - Inner padding.
 * @cssprop --lm-dropzone-radius - Surface radius.
 * @cssprop --lm-dropzone-border - Border color.
 * @cssprop --lm-dropzone-bg - Surface background.
 * @cssprop --lm-dropzone-active-bg - Background while dragging.
 *
 * @fires lm-drag-enter - Emitted when a valid drag enters. `detail.active` is `true`.
 * @fires lm-drag-leave - Emitted when the drag leaves. `detail.active` is `false`.
 * @fires lm-drop - Emitted after a drop or paste. `detail` is a `DropResult`.
 */
export class LmDropzone extends LumbreElement {
  static styles = dropzoneStyles;

  static properties = {
    accept: { type: String },
    multiple: { type: Boolean, reflect: true },
    maxFiles: { attribute: 'max-files', type: Number },
    minSize: { attribute: 'min-size', type: Number },
    maxSize: { attribute: 'max-size', type: Number },
    paste: { type: Boolean, reflect: true },
    directories: { type: Boolean, reflect: true },
    maxDepth: { attribute: 'max-depth', type: Number },
    disabled: { type: Boolean, reflect: true },
    label: { type: String },
  };

  /** File filter using the native `accept` syntax. */
  declare accept: string;
  /** Allows more than one file. */
  declare multiple: boolean;
  /** Maximum number of accepted files. */
  declare maxFiles: number | undefined;
  /** Minimum file size in bytes. */
  declare minSize: number | undefined;
  /** Maximum file size in bytes. */
  declare maxSize: number | undefined;
  /** Accepts files pasted from the clipboard. */
  declare paste: boolean;
  /** Traverses dropped directories. */
  declare directories: boolean;
  /** Maximum directory depth. */
  declare maxDepth: number | undefined;
  /** Suspends interaction. */
  declare disabled: boolean;
  /** Accessible name for the drop area. */
  declare label: string;

  private controller: DropzoneController | null = null;

  constructor() {
    super();
    this.accept = '';
    this.multiple = false;
    this.maxFiles = undefined;
    this.minSize = undefined;
    this.maxSize = undefined;
    this.paste = false;
    this.directories = false;
    this.maxDepth = undefined;
    this.disabled = false;
    this.label = '';
    enableLocaleUpdates(this);
  }

  /** Whether a valid drag is currently over the area. */
  get dragging(): boolean {
    return this.controller?.dragging ?? false;
  }

  /** Validates files without emitting a drop. */
  validate(files: readonly File[]): ReturnType<DropzoneController['validate']> {
    return (
      this.controller?.validate(files) ?? {
        accepted: [],
        rejected: [],
      }
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncController();
  }

  override disconnectedCallback(): void {
    this.controller?.destroy();
    this.controller = null;
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (
      changed.has('accept') ||
      changed.has('multiple') ||
      changed.has('maxFiles') ||
      changed.has('minSize') ||
      changed.has('maxSize') ||
      changed.has('paste') ||
      changed.has('directories') ||
      changed.has('maxDepth') ||
      changed.has('disabled')
    ) {
      this.syncController();
    }
  }

  private syncController(): void {
    this.controller?.destroy();
    this.controller = new DropzoneController(this, {
      accept: this.accept,
      multiple: this.multiple,
      maxFiles: this.maxFiles,
      minSize: this.minSize,
      maxSize: this.maxSize,
      paste: this.paste,
      directories: this.directories,
      maxDepth: this.maxDepth,
      disabled: () => this.disabled,
    });
  }

  protected render() {
    const label = this.label || msg('Drop zone', { id: 'dropzone.ariaLabel' });

    return html`
      <div part="base" class="base" role="group" aria-label=${label}>
        <slot>${msg('Drop files, links or items here', { id: 'dropzone.hint' })}</slot>
      </div>
    `;
  }
}

export type { DropResult };

defineElement('lm-dropzone', LmDropzone);

declare global {
  interface HTMLElementTagNameMap {
    'lm-dropzone': LmDropzone;
  }
}
