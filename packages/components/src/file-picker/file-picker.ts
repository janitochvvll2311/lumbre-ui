import { html, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  defineElement,
  fileMatchesAccept,
  formFieldStyles,
  LumbreFormControl,
  type DropResult,
} from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import '../dropzone/dropzone.js';
import '../format-bytes/format-bytes.js';
import { filePickerStyles } from './file-picker.styles.js';

export type FilePickerCapture = '' | 'user' | 'environment';
export type FilePickerRejectReason = 'type' | 'size' | 'count' | 'multiple' | 'total' | 'rejected';

/** A file rejected by type, size, count or total size. */
export interface FilePickerRejectedFile {
  file: File;
  reason: FilePickerRejectReason;
}

const UPLOAD_ICON = html`<svg
  part="icon"
  class="icon"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  <path d="M12 3v12" />
  <path d="m7 8 5-5 5 5" />
  <path d="M5 21h14" />
</svg>`;

const REMOVE_ICON = html`<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  aria-hidden="true"
>
  <path d="M6 6l12 12" />
  <path d="M18 6 6 18" />
</svg>`;

/**
 * A form-associated file picker with an optional drop area.
 *
 * The picked files are exposed through the `files` property and emitted with
 * `lm-change`. The component never uploads anything: it validates type, size
 * and count and lets the application decide what to do with the `File` objects.
 *
 * @summary Form-associated file picker with drag and drop.
 *
 * @customElement lm-file-picker
 *
 * @slot label - Label content. Takes precedence over the `label` property.
 * @slot help-text - Help content. Takes precedence over the `help-text` property.
 *
 * @part field - The label, control and help wrapper.
 * @part label - The visible label.
 * @part required - The required indicator.
 * @part control - The drop area, browse button and file list wrapper.
 * @part dropzone - The nested drop area.
 * @part browse - The native picker trigger.
 * @part icon - The upload icon.
 * @part files - The selected file list.
 * @part file - A selected file row.
 * @part file-name - The file name.
 * @part file-size - The formatted file size.
 * @part remove - The remove button for a file.
 * @part rejected - The rejected file list.
 * @part rejected-file - A rejected file row.
 * @part help-text - The help or error message.
 *
 * @cssprop --lm-file-picker-gap - Space between the drop area, button and lists.
 * @cssprop --lm-file-picker-bg - Browse button background.
 * @cssprop --lm-file-picker-fg - Text color.
 * @cssprop --lm-file-picker-border - Border color.
 *
 * @fires lm-change - Emitted when the selection changes. `detail.files` is the accepted list.
 * @fires lm-reject - Emitted when files are rejected. `detail.rejected` lists the reasons.
 */
export class LmFilePicker extends LumbreFormControl {
  static styles = [formFieldStyles, filePickerStyles];

  static properties = {
    ...LumbreFormControl.properties,
    files: { attribute: false },
    accept: { type: String },
    multiple: { type: Boolean, reflect: true },
    maxFiles: { attribute: 'max-files', type: Number },
    minSize: { attribute: 'min-size', type: Number },
    maxSize: { attribute: 'max-size', type: Number },
    maxTotalSize: { attribute: 'max-total-size', type: Number },
    directory: { type: Boolean, reflect: true },
    capture: { type: String },
    dropzone: { type: Boolean, reflect: true },
  };

  /** Accepted files. */
  declare files: File[];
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
  /** Maximum combined size of all accepted files in bytes. */
  declare maxTotalSize: number | undefined;
  /** Selects a directory instead of files. */
  declare directory: boolean;
  /** Camera hint for mobile browsers. */
  declare capture: FilePickerCapture;
  /** Shows the drag and drop area. */
  declare dropzone: boolean;

  private rejectedFiles: FilePickerRejectedFile[] = [];
  private customMessage = '';

  constructor() {
    super();
    this.files = [];
    this.accept = '';
    this.multiple = false;
    this.maxFiles = undefined;
    this.minSize = undefined;
    this.maxSize = undefined;
    this.maxTotalSize = undefined;
    this.directory = false;
    this.capture = '';
    this.dropzone = true;
    enableLocaleUpdates(this, () => this.validate());
  }

  /** Rejected files from the last selection, kept so the UI can explain them. */
  get rejected(): readonly FilePickerRejectedFile[] {
    return this.rejectedFiles;
  }

  /** The associated form, when available. */
  get form(): HTMLFormElement | null {
    return this.formControl.form;
  }

  /** Current validity message. */
  get validationMessage(): string {
    return this.formControl.validationMessage;
  }

  private get nativeInput(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>('input[type="file"]');
  }

  private get browseButton(): HTMLButtonElement | null {
    return this.renderRoot?.querySelector<HTMLButtonElement>('.browse');
  }

  override focus(options?: FocusOptions): void {
    this.browseButton?.focus(options);
  }

  override blur(): void {
    this.browseButton?.blur();
  }

  override click(): void {
    this.open();
  }

  /** Opens the native file selector. */
  open(): void {
    if (this.isDisabled) return;
    const input = this.nativeInput;
    if (!input) return;
    input.value = '';
    input.click();
  }

  /** Clears the accepted files. */
  clear(): void {
    if (this.files.length === 0 && this.rejectedFiles.length === 0) return;
    this.files = [];
    this.rejectedFiles = [];
    this.markTouched();
    this.commit();
  }

  /**
   * Removes one accepted file. Called without arguments, it removes the host
   * element, following the native `Element.remove()` contract.
   */
  override remove(file?: File): void {
    if (!file) {
      super.remove();
      return;
    }
    const next = this.files.filter((item) => item !== file);
    if (next.length === this.files.length) return;
    this.files = next;
    this.rejectedFiles = this.rejectedFiles.filter((item) => item.file !== file);
    this.markTouched();
    this.commit();
  }

  override setCustomValidity(message: string): void {
    this.customMessage = message;
    this.validate();
    this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncFormValue();
    this.validate();
  }

  override firstUpdated(): void {
    super.firstUpdated();
    this.syncFormValue();
    this.validate();
  }

  override formResetCallback(): void {
    this.customMessage = '';
    this.files = [];
    this.rejectedFiles = [];
    this.field.reset();
    this.formControl.reset();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  override formStateRestoreCallback(state: string | File | FormData | null): void {
    this.field.reset();
    this.files = this.readRestoredFiles(state);
    this.rejectedFiles = [];
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
  }

  override formDisabledCallback(disabled: boolean): void {
    super.formDisabledCallback(disabled);
    this.requestUpdate();
  }

  protected override get isFieldInvalid(): boolean {
    return (
      this.invalid ||
      (this.required && this.files.length === 0) ||
      !(this.formControl.validity?.valid ?? true)
    );
  }

  protected override validate(): void {
    const flags: ValidityStateFlags = {};
    let message = '';

    if (this.required && this.files.length === 0) {
      flags.valueMissing = true;
      message =
        this.errorMessage || msg('Please choose a file.', { id: 'filePicker.valueMissing' });
    } else if (this.customMessage) {
      flags.customError = true;
      message = this.customMessage;
    } else if (this.invalid) {
      flags.customError = true;
      message = this.errorMessage || msg('Invalid file selection.', { id: 'filePicker.invalid' });
    }

    this.formControl.setValidity(flags, message, this.browseButton ?? undefined);
  }

  override syncFormValue(): void {
    if (this.files.length === 0) {
      this.formControl.setFormValue(null);
      return;
    }

    if (this.name) {
      const data = new FormData();
      for (const file of this.files) data.append(this.name, file);
      this.formControl.setFormValue(data);
      return;
    }

    if (this.files.length === 1) {
      this.formControl.setFormValue(this.files[0] as File);
      return;
    }

    const data = new FormData();
    for (const file of this.files) data.append('file', file);
    this.formControl.setFormValue(data);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('files')) {
      this.syncFormValue();
      this.validate();
    }
  }

  private readRestoredFiles(state: string | File | FormData | null): File[] {
    if (state instanceof File) return [state];
    if (state instanceof FormData) {
      const files: File[] = [];
      for (const value of state.values()) {
        if (value instanceof File) files.push(value);
      }
      return files;
    }
    return [];
  }

  private sameFile(a: File, b: File): boolean {
    return (
      a.name === b.name &&
      a.size === b.size &&
      a.type === b.type &&
      a.lastModified === b.lastModified
    );
  }

  private addFiles(incoming: readonly File[], preRejected: FilePickerRejectedFile[] = []): void {
    const rejected: FilePickerRejectedFile[] = [...preRejected];
    const next = this.multiple ? [...this.files] : [];
    let changed = false;

    for (const file of incoming) {
      if (this.multiple && next.some((existing) => this.sameFile(existing, file))) continue;

      if (this.accept && !fileMatchesAccept(file, this.accept)) {
        rejected.push({ file, reason: 'type' });
        continue;
      }
      if (
        (this.minSize !== undefined && file.size < this.minSize) ||
        (this.maxSize !== undefined && file.size > this.maxSize)
      ) {
        rejected.push({ file, reason: 'size' });
        continue;
      }
      if (!this.multiple && next.length >= 1) {
        rejected.push({ file, reason: 'multiple' });
        continue;
      }
      if (this.maxFiles !== undefined && next.length >= this.maxFiles) {
        rejected.push({ file, reason: 'count' });
        continue;
      }

      const total = next.reduce((sum, item) => sum + item.size, 0);
      if (this.maxTotalSize !== undefined && total + file.size > this.maxTotalSize) {
        rejected.push({ file, reason: 'total' });
        continue;
      }

      next.push(file);
      changed = true;
    }

    if (changed) this.files = next;
    this.rejectedFiles = rejected;
    this.markTouched();
    this.syncFormValue();
    this.validate();
    this.requestUpdate();

    if (changed) this.emit('lm-change', { files: [...this.files] });
    if (rejected.length > 0) this.emit('lm-reject', { rejected });
  }

  private commit(): void {
    this.syncFormValue();
    this.validate();
    this.requestUpdate();
    this.emit('lm-change', { files: [...this.files] });
  }

  private readonly handleNativeChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];
    input.value = '';
    this.addFiles(files);
  };

  private readonly handleDrop = (event: CustomEvent<DropResult>): void => {
    event.stopPropagation();
    const detail = event.detail;
    const rejected: FilePickerRejectedFile[] = (detail.rejected ?? []).map((item) => ({
      file: item.file,
      reason: item.reason,
    }));
    this.addFiles(detail.files ?? [], rejected);
  };

  private readonly handleBrowse = (): void => {
    this.open();
  };

  private readonly handleRemove = (file: File): void => {
    this.remove(file);
  };

  private reasonText(reason: FilePickerRejectReason): string {
    switch (reason) {
      case 'type':
        return msg('Unsupported file type', { id: 'filePicker.rejectType' });
      case 'size':
        return msg('File size is not allowed', { id: 'filePicker.rejectSize' });
      case 'count':
        return msg('Too many files', { id: 'filePicker.rejectCount' });
      case 'multiple':
        return msg('Only one file is allowed', { id: 'filePicker.rejectMultiple' });
      case 'total':
        return msg('Total size is too large', { id: 'filePicker.rejectTotal' });
      default:
        return msg('File not allowed', { id: 'filePicker.rejectOther' });
    }
  }

  protected renderControl() {
    const dropLabel = this.label || msg('File upload', { id: 'filePicker.ariaLabel' });
    const browseLabel = this.multiple
      ? msg('Browse files', { id: 'filePicker.browseFiles' })
      : msg('Browse file', { id: 'filePicker.browseFile' });

    return html`
      <div part="control" class="control">
        ${
          this.dropzone
            ? html`<lm-dropzone
                part="dropzone"
                class="dropzone"
                label=${dropLabel}
                accept=${this.accept}
                ?multiple=${this.multiple}
                max-files=${this.maxFiles ?? nothing}
                min-size=${this.minSize ?? nothing}
                max-size=${this.maxSize ?? nothing}
                ?directories=${this.directory}
                ?disabled=${this.isDisabled}
                @lm-drop=${this.handleDrop}
                >${msg('Drop files here or browse', { id: 'filePicker.dropHint' })}</lm-dropzone
              >`
            : nothing
        }
        <input
          class="native"
          type="file"
          hidden
          accept=${this.accept || nothing}
          ?multiple=${this.multiple}
          ?webkitdirectory=${this.directory}
          capture=${this.capture || nothing}
          ?disabled=${this.isDisabled}
          @change=${this.handleNativeChange}
        />
        <button
          part="browse"
          id=${this.field.id}
          class="browse"
          type="button"
          ?disabled=${this.isDisabled}
          aria-invalid=${this.field.invalid ? 'true' : nothing}
          aria-describedby=${this.field.describedBy || nothing}
          @click=${this.handleBrowse}
        >
          ${UPLOAD_ICON}
          <span class="browse-label">${browseLabel}</span>
        </button>
        ${
          this.files.length > 0
            ? html`<ul
                part="files"
                class="files"
                aria-label=${msg('Selected files', { id: 'filePicker.selected' })}
              >
                ${repeat(
                  this.files,
                  (file) => file,
                  (file) =>
                    html`<li part="file" class="file">
                      <span part="file-name" class="file-name" title=${file.name}
                        >${file.name}</span
                      >
                      <lm-format-bytes part="file-size" class="file-size" .value=${file.size}>
                      </lm-format-bytes>
                      <button
                        part="remove"
                        class="remove"
                        type="button"
                        ?disabled=${this.isDisabled}
                        aria-label="${msg('Remove', { id: 'filePicker.remove' })} ${file.name}"
                        @click=${() => this.handleRemove(file)}
                      >
                        ${REMOVE_ICON}
                      </button>
                    </li>`,
                )}
              </ul>`
            : nothing
        }
        ${
          this.rejectedFiles.length > 0
            ? html`<ul
                part="rejected"
                class="rejected"
                aria-label=${msg('Rejected files', { id: 'filePicker.rejectedLabel' })}
              >
                ${repeat(
                  this.rejectedFiles,
                  (item) => item,
                  (item) =>
                    html`<li part="rejected-file" class="rejected-file">
                      <span class="rejected-name">${item.file.name}</span>
                      <span class="rejected-reason">${this.reasonText(item.reason)}</span>
                    </li>`,
                )}
              </ul>`
            : nothing
        }
      </div>
    `;
  }
}

export type { DropResult };

defineElement('lm-file-picker', LmFilePicker);

declare global {
  interface HTMLElementTagNameMap {
    'lm-file-picker': LmFilePicker;
  }
}

export interface LmFilePickerEventMap {
  'lm-change': CustomEvent<{ files: File[] }>;
  'lm-reject': CustomEvent<{ rejected: FilePickerRejectedFile[] }>;
}
