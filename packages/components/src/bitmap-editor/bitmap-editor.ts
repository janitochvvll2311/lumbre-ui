import { html, nothing, type PropertyValues } from 'lit';
import { defineElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { EditorShellElement } from '../editor/editor-shell.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';
import { isSafeImageSource } from '../image-editor/image-model.js';
import { applyBitmapEffect, type BitmapEffect } from './bitmap-model.js';
import { bitmapEditorStyles } from './bitmap-editor.styles.js';

type BitmapTool = 'brush' | 'eraser';

const MAX_HISTORY = 20;

/**
 * A bitmap canvas editor with real pixel tools, effects, history and file
 * open/save.
 *
 * The canvas is the source of truth: brush and eraser strokes, pixel effects,
 * undo/redo and reset operate on the bitmap pixels. The application can set
 * `src` or use the Open button; Save emits `lm-save` with a PNG `Blob` and
 * downloads it unless the event is prevented.
 *
 * @summary Pixel bitmap editor with tools, effects and file open/save.
 *
 * @customElement lm-bitmap-editor
 *
 * @part surface - The editor workspace.
 * @part toolbar - Tool, effect and file toolbar.
 * @part brush - Brush tool button.
 * @part eraser - Eraser tool button.
 * @part color - Stroke color input.
 * @part size - Brush size slider.
 * @part grayscale - Grayscale effect button.
 * @part sepia - Sepia effect button.
 * @part invert - Invert effect button.
 * @part blur - Blur effect button.
 * @part undo - Undo button.
 * @part redo - Redo button.
 * @part reset - Reset button.
 * @part open - Open image button.
 * @part save - Save PNG button.
 * @part file-input - Hidden image file input.
 * @part stage - Canvas stage.
 * @part canvas - Drawing canvas.
 * @part empty - Empty, unsafe or load-error message.
 * @part status-info - Image dimensions and brush size.
 *
 * @cssprop --lm-bitmap-bg - Stage backdrop.
 * @cssprop --lm-bitmap-border - Border color.
 * @cssprop --lm-bitmap-checker-a - First transparency checker color.
 * @cssprop --lm-bitmap-checker-b - Second transparency checker color.
 *
 * @fires lm-input - Emitted when an edit changes the bitmap.
 * @fires lm-change - Emitted when a stroke, effect or history step commits.
 * @fires lm-load - Emitted after a source or file loads. Detail: `{ src, width, height }`.
 * @fires lm-save - Emitted on Save or Ctrl/Cmd+S. Detail: `{ blob, width, height }`; cancelable.
 */
export class LmBitmapEditor extends EditorShellElement {
  static styles = [editorShellStyles, bitmapEditorStyles];

  static properties = {
    ...EditorShellElement.properties,
    src: { type: String },
    alt: { type: String },
    crossOrigin: { attribute: 'crossorigin', type: String },
    filename: { type: String },
    brushSize: { attribute: 'brush-size', type: Number },
    color: { type: String },
    tool: { type: String, reflect: true },
    loaded: { state: true },
    unsafe: { state: true },
    failed: { state: true },
    width: { state: true },
    height: { state: true },
    historyTick: { state: true },
  };

  /** Image URL or data/blob URL to load into the canvas. */
  declare src: string;
  /** Alternative text used as the canvas accessible name. */
  declare alt: string;
  /** CORS mode for cross-origin images. */
  declare crossOrigin: string;
  /** Download file name used by Save. */
  declare filename: string;
  /** Brush diameter in image pixels. */
  declare brushSize: number;
  /** Brush color as a CSS color. */
  declare color: string;
  /** Active tool. */
  declare tool: BitmapTool;

  private loaded = false;
  private unsafe = false;
  private failed = false;
  private width = 0;
  private height = 0;
  private historyTick = 0;
  private original?: ImageData;
  private undoStack: ImageData[] = [];
  private redoStack: ImageData[] = [];
  private drawing = false;
  private lastPoint?: { x: number; y: number };
  private loadToken = 0;

  constructor() {
    super();
    this.src = '';
    this.alt = '';
    this.crossOrigin = '';
    this.filename = 'bitmap.png';
    this.brushSize = 12;
    this.color = '#4666e0';
    this.tool = 'brush';
  }

  protected override shouldRenderStatus(): boolean {
    return true;
  }

  protected override renderStatusContent() {
    return html`<slot name="status"></slot>
      <span part="status-info">
        ${this.loaded ? `${this.width} × ${this.height} px` : msg('No image', { id: 'bitmapEditor.noImageStatus' })}
        · ${msg('Brush size', { id: 'bitmapEditor.brushSize' })}: ${this.brushSize}px
      </span>`;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('src')) void this.loadSource(this.src);
  }

  private canvas(): HTMLCanvasElement | null {
    return this.renderRoot.querySelector<HTMLCanvasElement>('canvas[part~="canvas"]');
  }

  private context(): CanvasRenderingContext2D | null {
    return this.canvas()?.getContext('2d', { willReadFrequently: true }) ?? null;
  }

  private nextTick(): void {
    this.historyTick += 1;
  }

  /** Loads an image URL into the canvas, resetting history and dirty state. */
  async loadSource(src: string): Promise<void> {
    const token = (this.loadToken += 1);
    this.loading = true;
    this.unsafe = false;
    this.failed = false;
    this.loaded = false;
    this.drawing = false;
    if (!src) {
      this.loading = false;
      this.width = 0;
      this.height = 0;
      this.original = undefined;
      this.undoStack = [];
      this.redoStack = [];
      this.nextTick();
      this.requestUpdate();
      return;
    }
    if (!isSafeImageSource(src)) {
      this.loading = false;
      this.unsafe = true;
      this.original = undefined;
      this.undoStack = [];
      this.redoStack = [];
      this.requestUpdate();
      return;
    }
    const canvas = this.canvas();
    const context = this.context();
    const ImageCtor = this.ownerDocument?.defaultView?.Image;
    if (!canvas || !context || !ImageCtor) {
      this.loading = false;
      this.failed = true;
      this.requestUpdate();
      return;
    }
    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new ImageCtor();
        if (this.crossOrigin) element.crossOrigin = this.crossOrigin;
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error('image load failed'));
        element.src = src;
      });
      if (token !== this.loadToken) return;
      const naturalWidth = image.naturalWidth || image.width || 1;
      const naturalHeight = image.naturalHeight || image.height || 1;
      const scale = Math.min(1, 2048 / Math.max(naturalWidth, naturalHeight));
      canvas.width = Math.max(1, Math.round(naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(naturalHeight * scale));
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      this.width = canvas.width;
      this.height = canvas.height;
      this.original = context.getImageData(0, 0, canvas.width, canvas.height);
      this.undoStack = [];
      this.redoStack = [];
      this.loaded = true;
      this.loading = false;
      this.dirty = false;
      this.nextTick();
      this.emit('lm-load', { src, width: this.width, height: this.height });
      this.requestUpdate();
    } catch {
      if (token !== this.loadToken) return;
      this.loading = false;
      this.failed = true;
      this.requestUpdate();
    }
  }

  private pushUndo(): void {
    const canvas = this.canvas();
    const context = this.context();
    if (!canvas || !context || !this.loaded) return;
    this.undoStack.push(context.getImageData(0, 0, canvas.width, canvas.height));
    if (this.undoStack.length > MAX_HISTORY) this.undoStack.shift();
    this.redoStack = [];
    this.nextTick();
  }

  private markEdited(): void {
    this.dirty = true;
    this.emit('lm-input', {});
    this.emit('lm-change', { width: this.width, height: this.height });
    this.nextTick();
    this.requestUpdate();
  }

  /** Reverts the last stroke or effect. */
  undo(): void {
    if (this.readonly || this.undoStack.length === 0) return;
    const canvas = this.canvas();
    const context = this.context();
    if (!canvas || !context) return;
    const previous = this.undoStack.pop();
    if (!previous) return;
    this.redoStack.push(context.getImageData(0, 0, canvas.width, canvas.height));
    context.putImageData(previous, 0, 0);
    this.markEdited();
  }

  /** Reapplies the last undone step. */
  redo(): void {
    if (this.readonly || this.redoStack.length === 0) return;
    const canvas = this.canvas();
    const context = this.context();
    if (!canvas || !context) return;
    const next = this.redoStack.pop();
    if (!next) return;
    this.undoStack.push(context.getImageData(0, 0, canvas.width, canvas.height));
    context.putImageData(next, 0, 0);
    this.markEdited();
  }

  /** Restores the original pixels as loaded from `src`. */
  reset(): void {
    if (this.readonly || !this.loaded || !this.original) return;
    this.pushUndo();
    const context = this.context();
    if (!context) return;
    context.putImageData(this.original, 0, 0);
    this.markEdited();
  }

  /** Applies a pixel effect to the loaded bitmap. */
  applyEffect(effect: BitmapEffect): void {
    if (this.readonly || !this.loaded) return;
    const canvas = this.canvas();
    const context = this.context();
    if (!canvas || !context) return;
    this.pushUndo();
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    image.data.set(applyBitmapEffect(image.data, canvas.width, canvas.height, effect));
    context.putImageData(image, 0, 0);
    this.markEdited();
  }

  /** Exports the current canvas as a data URL. */
  toDataUrl(type = 'image/png', quality?: number): string {
    const canvas = this.canvas();
    if (!canvas || !this.loaded) return '';
    return canvas.toDataURL(type, quality);
  }

  /** Exports the current canvas as a Blob. */
  toBlob(type = 'image/png', quality?: number): Promise<Blob | null> {
    const canvas = this.canvas();
    if (!canvas || !this.loaded || typeof canvas.toBlob !== 'function') {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), type, quality));
  }

  private download(blob: Blob): void {
    const view = this.ownerDocument?.defaultView;
    if (!view?.URL?.createObjectURL) return;
    const url = view.URL.createObjectURL(blob);
    const anchor = this.ownerDocument.createElement('a');
    anchor.href = url;
    anchor.download = this.filename || 'bitmap.png';
    anchor.click();
    view.URL.revokeObjectURL(url);
  }

  protected override requestSave(): void {
    void this.save();
  }

  private async save(): Promise<void> {
    const blob = await this.toBlob();
    const event = this.emit(
      'lm-save',
      { blob, width: this.width, height: this.height },
      { cancelable: true },
    );
    if (!event.defaultPrevented && blob) this.download(blob);
  }

  private pointFromEvent(event: PointerEvent): { x: number; y: number } | null {
    const canvas = this.canvas();
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return {
      x: Math.min(canvas.width - 1, Math.max(0, x)),
      y: Math.min(canvas.height - 1, Math.max(0, y)),
    };
  }

  private drawStroke(from: { x: number; y: number }, to: { x: number; y: number }): void {
    const context = this.context();
    if (!context) return;
    context.save();
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = Math.max(1, this.brushSize);
    context.strokeStyle = this.color;
    context.fillStyle = this.color;
    context.globalCompositeOperation = this.tool === 'eraser' ? 'destination-out' : 'source-over';
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.stroke();
    context.beginPath();
    context.arc(to.x, to.y, Math.max(1, this.brushSize) / 2, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (this.readonly || !this.loaded) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const point = this.pointFromEvent(event);
    if (!point) return;
    event.preventDefault();
    this.pushUndo();
    this.drawing = true;
    this.lastPoint = point;
    this.drawStroke(point, point);
    this.dirty = true;
    try {
      this.canvas()?.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic or inactive pointers cannot be captured; drawing still works.
    }
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.drawing || this.readonly) return;
    const point = this.pointFromEvent(event);
    if (!point) return;
    event.preventDefault();
    this.drawStroke(this.lastPoint ?? point, point);
    this.lastPoint = point;
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (!this.drawing) return;
    this.drawing = false;
    this.lastPoint = undefined;
    try {
      this.canvas()?.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore pointers that were never captured.
    }
    this.markEdited();
  };

  private readonly handlePointerCancel = (event: PointerEvent): void => {
    if (!this.drawing) return;
    this.drawing = false;
    this.lastPoint = undefined;
    try {
      this.canvas()?.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore pointers that were never captured.
    }
  };

  private async fileToDataUrl(file: File): Promise<string> {
    const Reader = this.ownerDocument?.defaultView?.FileReader;
    if (Reader) {
      return new Promise((resolve, reject) => {
        const reader = new Reader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('read failed'));
        reader.readAsDataURL(file);
      });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return `data:${file.type || 'image/png'};base64,${btoa(binary)}`;
  }

  private readonly handleFileInput = async (event: Event): Promise<void> => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const dataUrl = await this.fileToDataUrl(file);
      this.src = dataUrl;
    } catch {
      this.failed = true;
      this.requestUpdate();
    }
  };

  private toolButton(tool: BitmapTool, label: string) {
    return html`<button
      part=${tool}
      class="tool"
      type="button"
      aria-pressed=${this.tool === tool ? 'true' : 'false'}
      ?disabled=${this.readonly || !this.loaded}
      @click=${() => (this.tool = tool)}
    >
      ${label}
    </button>`;
  }

  private effectButton(effect: BitmapEffect, label: string) {
    return html`<button
      part=${effect}
      class="tool"
      type="button"
      ?disabled=${this.readonly || !this.loaded}
      @click=${() => this.applyEffect(effect)}
    >
      ${label}
    </button>`;
  }

  protected override renderSurface() {
    const label = this.alt || this.label || msg('Bitmap canvas', { id: 'bitmapEditor.canvas' });
    return html`<div part="surface" class="workspace">
      <div part="toolbar" class="toolbar">
        <div
          class="group"
          role="group"
          aria-label=${msg('Drawing tools', { id: 'bitmapEditor.tools' })}
        >
          ${this.toolButton('brush', msg('Brush', { id: 'bitmapEditor.brush' }))}
          ${this.toolButton('eraser', msg('Eraser', { id: 'bitmapEditor.eraser' }))}
          <label part="color" class="field">
            <span>${msg('Color', { id: 'bitmapEditor.color' })}</span>
            <input
              type="color"
              .value=${this.color}
              ?disabled=${this.readonly}
              @input=${(event: Event) => (this.color = (event.target as HTMLInputElement).value)}
            />
          </label>
          <label part="size" class="field">
            <span>${msg('Size', { id: 'bitmapEditor.sizeLabel' })}</span>
            <input
              type="range"
              min="1"
              max="64"
              step="1"
              .value=${String(this.brushSize)}
              ?disabled=${this.readonly}
              @input=${(event: Event) =>
                (this.brushSize = Number((event.target as HTMLInputElement).value))}
            />
          </label>
        </div>
        <div
          class="group"
          role="group"
          aria-label=${msg('Effects', { id: 'bitmapEditor.effects' })}
        >
          ${this.effectButton('grayscale', msg('Grayscale', { id: 'bitmapEditor.grayscale' }))}
          ${this.effectButton('sepia', msg('Sepia', { id: 'bitmapEditor.sepia' }))}
          ${this.effectButton('invert', msg('Invert', { id: 'bitmapEditor.invert' }))}
          ${this.effectButton('blur', msg('Blur', { id: 'bitmapEditor.blur' }))}
        </div>
        <div
          class="group"
          role="group"
          aria-label=${msg('History and files', { id: 'bitmapEditor.history' })}
        >
          <button
            part="undo"
            class="tool"
            type="button"
            ?disabled=${this.readonly || this.undoStack.length === 0}
            @click=${() => this.undo()}
          >
            ${msg('Undo', { id: 'bitmapEditor.undo' })}
          </button>
          <button
            part="redo"
            class="tool"
            type="button"
            ?disabled=${this.readonly || this.redoStack.length === 0}
            @click=${() => this.redo()}
          >
            ${msg('Redo', { id: 'bitmapEditor.redo' })}
          </button>
          <button
            part="reset"
            class="tool"
            type="button"
            ?disabled=${this.readonly || !this.loaded}
            @click=${() => this.reset()}
          >
            ${msg('Reset', { id: 'bitmapEditor.reset' })}
          </button>
          <button
            part="open"
            class="tool"
            type="button"
            ?disabled=${this.readonly}
            @click=${() =>
              this.renderRoot.querySelector<HTMLInputElement>('[part="file-input"]')?.click()}
          >
            ${msg('Open', { id: 'bitmapEditor.open' })}
          </button>
          <input
            part="file-input"
            class="file-input"
            type="file"
            accept="image/*"
            @change=${this.handleFileInput}
          />
          <button
            part="save"
            class="tool"
            type="button"
            ?disabled=${!this.loaded}
            @click=${() => this.requestSave()}
          >
            ${msg('Save', { id: 'bitmapEditor.save' })}
          </button>
        </div>
      </div>
      <div part="stage" class="stage">
        <div class="canvas-wrap">
          <canvas
            part="canvas"
            class="canvas"
            ?hidden=${!this.loaded}
            role="img"
            aria-label=${label}
            @pointerdown=${this.handlePointerDown}
            @pointermove=${this.handlePointerMove}
            @pointerup=${this.handlePointerUp}
            @pointercancel=${this.handlePointerCancel}
          ></canvas>
          ${
            !this.loaded
              ? this.unsafe
                ? html`<p part="empty" class="empty" role="alert">
                    ${msg('Unsupported image source', { id: 'bitmapEditor.unsafe' })}
                  </p>`
                : this.failed
                  ? html`<p part="empty" class="empty" role="alert">
                      ${msg('Image could not be loaded', { id: 'bitmapEditor.loadError' })}
                    </p>`
                  : html`<p part="empty" class="empty">
                      ${msg('No image loaded', { id: 'bitmapEditor.noImage' })}
                    </p>`
              : nothing
          }
        </div>
      </div>
    </div>`;
  }
}

defineElement('lm-bitmap-editor', LmBitmapEditor);

declare global {
  interface HTMLElementTagNameMap {
    'lm-bitmap-editor': LmBitmapEditor;
  }
}
