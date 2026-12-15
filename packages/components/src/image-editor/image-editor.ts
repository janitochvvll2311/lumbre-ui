import { html, type PropertyValues } from 'lit';
import { defineElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { EditorShellElement } from '../editor/editor-shell.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';
import {
  CROP_PRESETS,
  createImageDocument,
  cropPresetKey,
  isSafeImageSource,
  normalizeAdjustments,
  normalizeCrop,
  normalizeImageDocument,
  normalizeRotation,
  type ImageAdjustments,
  type ImageCrop,
  type ImageEditorDocument,
} from './image-model.js';
import { imageEditorStyles } from './image-editor.styles.js';

/**
 * An image editor built on the shared editor shell.
 *
 * The editor transforms and adjusts an image through a plain JSON document:
 * rotation, flipping, zoom, normalized crop and brightness/contrast/saturation
 * adjustments. It owns no image loading or persistence; the application
 * provides a safe `src` and saves the document on `lm-save`.
 *
 * @summary Image transform and adjustment editor.
 *
 * @customElement lm-image-editor
 *
 * @part surface - The split preview and controls workspace.
 * @part tools - Rotate, flip and reset toolbar.
 * @part rotate-left - Rotate left button.
 * @part rotate-right - Rotate right button.
 * @part flip-horizontal - Flip horizontal button.
 * @part flip-vertical - Flip vertical button.
 * @part reset - Reset button.
 * @part stage - Image preview container.
 * @part image - The transformed image preview.
 * @part empty - Empty, unsafe or failed preview message.
 * @part panel - Adjustment panel.
 * @part crop - Crop preset selector.
 * @part zoom - Zoom slider.
 * @part brightness - Brightness slider.
 * @part contrast - Contrast slider.
 * @part saturation - Saturation slider.
 *
 * @cssprop --lm-image-bg - Preview backdrop.
 * @cssprop --lm-image-fg - Panel text color.
 *
 * @fires lm-input - Emitted on every edit. Detail: `{ value }`.
 * @fires lm-change - Emitted when an edit applies to the document. Detail: `{ value }`.
 * @fires lm-save - Emitted on Ctrl/Cmd+S. Detail: `{ value }`.
 */
export class LmImageEditor extends EditorShellElement {
  static styles = [editorShellStyles, imageEditorStyles];

  static properties = {
    ...EditorShellElement.properties,
    value: { attribute: false },
  };

  /** Current image editing document. */
  declare value: ImageEditorDocument;

  private failedSrc = '';
  private previewError = false;

  constructor() {
    super();
    this.value = createImageDocument();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('value') && this.value?.src !== this.failedSrc) {
      this.previewError = false;
    }
  }

  protected override requestSave(): void {
    this.emit('lm-save', { value: normalizeImageDocument(this.value) });
  }

  /** Rotates the image clockwise by a multiple of 90 degrees. */
  rotate(delta: number): void {
    if (this.readonly) return;
    const document = normalizeImageDocument(this.value);
    this.applyDocument({
      ...document,
      rotation: normalizeRotation((document.rotation ?? 0) + delta),
    });
  }

  /** Mirrors the image horizontally or vertically. */
  flip(axis: 'x' | 'y'): void {
    if (this.readonly) return;
    const document = normalizeImageDocument(this.value);
    this.applyDocument(
      axis === 'x'
        ? { ...document, flipX: !document.flipX }
        : { ...document, flipY: !document.flipY },
    );
  }

  /** Applies a crop preset by name, or a custom normalized crop. */
  setCrop(crop: string | Partial<ImageCrop>): void {
    if (this.readonly || crop === 'custom') return;
    const document = normalizeImageDocument(this.value);
    const next =
      typeof crop === 'string' ? (CROP_PRESETS[crop] ?? CROP_PRESETS.full!) : normalizeCrop(crop);
    this.applyDocument({ ...document, crop: normalizeCrop(next) });
  }

  /** Updates one color adjustment percentage. */
  setAdjustment(name: keyof ImageAdjustments, value: number): void {
    if (this.readonly) return;
    const document = normalizeImageDocument(this.value);
    this.applyDocument({
      ...document,
      adjustments: normalizeAdjustments({ ...document.adjustments, [name]: value }),
    });
  }

  /** Restores transform, crop and adjustments while keeping `src` and `alt`. */
  reset(): void {
    if (this.readonly) return;
    const document = normalizeImageDocument(this.value);
    this.applyDocument(createImageDocument(document.src, document.alt ?? ''));
  }

  private applyDocument(next: ImageEditorDocument): void {
    const normalized = normalizeImageDocument(next);
    if (JSON.stringify(normalized) === JSON.stringify(normalizeImageDocument(this.value))) return;
    this.value = normalized;
    this.dirty = true;
    this.emit('lm-input', { value: normalized });
    this.emit('lm-change', { value: normalized });
    this.requestUpdate();
  }

  private transformStyle(document: ImageEditorDocument): string {
    const zoom = document.zoom ?? 1;
    const flipX = document.flipX ? -1 : 1;
    const flipY = document.flipY ? -1 : 1;
    return [
      `transform:scale(${zoom}) rotate(${document.rotation ?? 0}deg) scale(${flipX}, ${flipY})`,
      `transform-origin:center`,
    ].join(';');
  }

  private filterStyle(document: ImageEditorDocument): string {
    const adjustments = document.adjustments ?? normalizeAdjustments();
    return `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%)`;
  }

  private clipStyle(crop: ImageCrop): string {
    const top = crop.y * 100;
    const right = (1 - crop.x - crop.width) * 100;
    const bottom = (1 - crop.y - crop.height) * 100;
    const left = crop.x * 100;
    return `inset(${top}% ${right}% ${bottom}% ${left}%)`;
  }

  protected override renderSurface() {
    const document = normalizeImageDocument(this.value ?? createImageDocument());
    const src = document.src ?? '';
    const safe = isSafeImageSource(src);
    const failed = this.previewError && this.failedSrc === src;
    const alt = document.alt || this.label || msg('Image preview', { id: 'imageEditor.preview' });
    const adjustments = document.adjustments ?? normalizeAdjustments();
    const crop = document.crop ?? normalizeCrop();
    return html`<div part="surface" class="workspace">
      <div class="stage-wrap">
        <div part="tools" class="tools">
          <button
            part="rotate-left"
            class="tool"
            type="button"
            ?disabled=${this.readonly || !src}
            @click=${() => this.rotate(-90)}
          >
            ${msg('Rotate left', { id: 'imageEditor.rotateLeft' })}
          </button>
          <button
            part="rotate-right"
            class="tool"
            type="button"
            ?disabled=${this.readonly || !src}
            @click=${() => this.rotate(90)}
          >
            ${msg('Rotate right', { id: 'imageEditor.rotateRight' })}
          </button>
          <button
            part="flip-horizontal"
            class="tool"
            type="button"
            ?disabled=${this.readonly || !src}
            @click=${() => this.flip('x')}
          >
            ${msg('Flip horizontal', { id: 'imageEditor.flipHorizontal' })}
          </button>
          <button
            part="flip-vertical"
            class="tool"
            type="button"
            ?disabled=${this.readonly || !src}
            @click=${() => this.flip('y')}
          >
            ${msg('Flip vertical', { id: 'imageEditor.flipVertical' })}
          </button>
          <button
            part="reset"
            class="tool"
            type="button"
            ?disabled=${this.readonly || !src}
            @click=${() => this.reset()}
          >
            ${msg('Reset', { id: 'imageEditor.reset' })}
          </button>
        </div>
        <div part="stage" class="stage">
          ${
            !src
              ? html`<p part="empty" class="empty">
                  ${msg('No image selected', { id: 'imageEditor.empty' })}
                </p>`
              : !safe
                ? html`<p part="empty" class="empty" role="alert">
                    ${msg('Unsupported image source', { id: 'imageEditor.unsafe' })}
                  </p>`
                : failed
                  ? html`<p part="empty" class="empty" role="alert">
                      ${msg('Image could not be loaded', { id: 'imageEditor.loadError' })}
                    </p>`
                  : html`<img
                      part="image"
                      class="image"
                      src=${src}
                      alt=${alt}
                      style=${`${this.transformStyle(document)};filter:${this.filterStyle(
                        document,
                      )};clip-path:${this.clipStyle(crop)}`}
                      @error=${() => {
                        this.failedSrc = src;
                        this.previewError = true;
                        this.requestUpdate();
                      }}
                    />`
          }
        </div>
      </div>
      <div part="panel" class="panel">
        <p class="panel-title">${msg('Adjustments', { id: 'imageEditor.adjustments' })}</p>
        <label part="crop" class="field">
          <span>${msg('Crop', { id: 'imageEditor.crop' })}</span>
          <select
            ?disabled=${this.readonly || !src}
            .value=${cropPresetKey(crop)}
            @change=${(event: Event) => this.setCrop((event.target as HTMLSelectElement).value)}
          >
            <option value="custom" disabled ?selected=${cropPresetKey(crop) === 'custom'}>
              ${msg('Custom', { id: 'imageEditor.cropCustom' })}
            </option>
            <option value="full" ?selected=${cropPresetKey(crop) === 'full'}>
              ${msg('Full', { id: 'imageEditor.cropFull' })}
            </option>
            <option value="square" ?selected=${cropPresetKey(crop) === 'square'}>
              ${msg('Square', { id: 'imageEditor.cropSquare' })}
            </option>
            <option value="wide" ?selected=${cropPresetKey(crop) === 'wide'}>
              ${msg('Wide', { id: 'imageEditor.cropWide' })}
            </option>
            <option value="portrait" ?selected=${cropPresetKey(crop) === 'portrait'}>
              ${msg('Portrait', { id: 'imageEditor.cropPortrait' })}
            </option>
          </select>
        </label>
        ${this.renderRange(
          'zoom',
          msg('Zoom', { id: 'imageEditor.zoom' }),
          document.zoom ?? 1,
          1,
          3,
          0.1,
          (value) => `${value.toFixed(1)}×`,
          (value) => this.applyDocument({ ...document, zoom: value }),
        )}
        ${this.renderRange(
          'brightness',
          msg('Brightness', { id: 'imageEditor.brightness' }),
          adjustments.brightness,
          0,
          200,
          1,
          (value) => `${Math.round(value)}%`,
          (value) => this.setAdjustment('brightness', value),
        )}
        ${this.renderRange(
          'contrast',
          msg('Contrast', { id: 'imageEditor.contrast' }),
          adjustments.contrast,
          0,
          200,
          1,
          (value) => `${Math.round(value)}%`,
          (value) => this.setAdjustment('contrast', value),
        )}
        ${this.renderRange(
          'saturation',
          msg('Saturation', { id: 'imageEditor.saturation' }),
          adjustments.saturation,
          0,
          200,
          1,
          (value) => `${Math.round(value)}%`,
          (value) => this.setAdjustment('saturation', value),
        )}
      </div>
    </div>`;
  }

  private renderRange(
    part: string,
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    format: (value: number) => string,
    onChange: (value: number) => void,
  ) {
    return html`<label part=${part} class="field">
      <span class="field-row">
        <span>${label}</span>
        <output>${format(value)}</output>
      </span>
      <input
        type="range"
        min=${min}
        max=${max}
        step=${step}
        .value=${String(value)}
        ?disabled=${this.readonly || !this.value?.src}
        aria-label=${label}
        @input=${(event: Event) => onChange(Number((event.target as HTMLInputElement).value))}
      />
    </label>`;
  }
}

defineElement('lm-image-editor', LmImageEditor);

declare global {
  interface HTMLElementTagNameMap {
    'lm-image-editor': LmImageEditor;
  }
}
