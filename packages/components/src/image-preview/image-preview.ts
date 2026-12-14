import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { isSafeImageSource } from '../image-editor/image-model.js';
import { imagePreviewStyles } from './image-preview.styles.js';

interface MetadataRow {
  label: string;
  value: string;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} kB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function sourceType(src: string): string {
  const match = /^data:([^;,]+)/i.exec(src);
  return match?.[1] ?? '';
}

function sourceSize(src: string): number | undefined {
  const comma = src.indexOf(',');
  if (!src.startsWith('data:') || comma < 0) return undefined;
  const meta = src.slice(0, comma);
  const payload = src.slice(comma + 1);
  try {
    if (meta.includes(';base64')) {
      const binary = atob(payload);
      return binary.length;
    }
    return new TextEncoder().encode(decodeURIComponent(payload)).length;
  } catch {
    return undefined;
  }
}

/**
 * A safe image preview with transparency checkerboard and metadata.
 *
 * Renders an image inside a checkerboard frame and lists the known metadata
 * (dimensions, format and byte size). Natural dimensions are filled in after
 * the browser loads the image; explicit `width` and `height` props provide
 * deterministic SSR metadata. The element never interprets HTML and rejects
 * active URL schemes.
 *
 * @summary Accessible image preview with transparency and metadata.
 *
 * @customElement lm-image-preview
 *
 * @part base - The figure wrapper.
 * @part frame - The checkerboard image frame.
 * @part image - The preview image.
 * @part empty - Empty, unsafe or load-error message.
 * @part metadata - The metadata list.
 *
 * @cssprop --lm-image-preview-bg - Frame background.
 * @cssprop --lm-image-preview-checker-a - First checkerboard color.
 * @cssprop --lm-image-preview-checker-b - Second checkerboard color.
 * @cssprop --lm-image-preview-border - Frame border color.
 * @cssprop --lm-image-preview-radius - Frame corner radius.
 */
export class LmImagePreview extends LumbreElement {
  static styles = imagePreviewStyles;

  static properties = {
    src: { type: String },
    alt: { type: String },
    name: { type: String },
    type: { type: String },
    size: { type: Number },
    width: { type: Number },
    height: { type: Number },
    checkerboard: { type: Boolean, reflect: true },
    naturalWidth: { state: true },
    naturalHeight: { state: true },
    failedSrc: { state: true },
  };

  /** Image URL or data/blob URL. */
  declare src: string;
  /** Alternative text of the image. */
  declare alt: string;
  /** Optional file or asset name shown in metadata. */
  declare name: string;
  /** MIME type; inferred from data URLs when omitted. */
  declare type: string;
  /** Byte size; inferred from data URLs when omitted. */
  declare size: number;
  /** Explicit width used before the image loads and during SSR. */
  declare width: number;
  /** Explicit height used before the image loads and during SSR. */
  declare height: number;
  /** Shows the transparency checkerboard behind the image. */
  declare checkerboard: boolean;

  private naturalWidth = 0;
  private naturalHeight = 0;
  private failedSrc = '';

  constructor() {
    super();
    this.src = '';
    this.alt = '';
    this.name = '';
    this.type = '';
    this.size = 0;
    this.width = 0;
    this.height = 0;
    this.checkerboard = true;
    enableLocaleUpdates(this);
  }

  private metadata(src: string): MetadataRow[] {
    const rows: MetadataRow[] = [];
    if (this.name) rows.push({ label: msg('Name', { id: 'imagePreview.name' }), value: this.name });
    const width = this.width > 0 ? this.width : this.naturalWidth;
    const height = this.height > 0 ? this.height : this.naturalHeight;
    if (width > 0 && height > 0) {
      rows.push({
        label: msg('Dimensions', { id: 'imagePreview.dimensions' }),
        value: `${width} × ${height} px`,
      });
    }
    const type = this.type || sourceType(src);
    if (type) rows.push({ label: msg('Format', { id: 'imagePreview.format' }), value: type });
    const bytes = this.size > 0 ? this.size : (sourceSize(src) ?? 0);
    if (bytes > 0) {
      rows.push({ label: msg('Size', { id: 'imagePreview.size' }), value: formatBytes(bytes) });
    }
    return rows;
  }

  protected render() {
    const src = this.src.trim();
    const safe = isSafeImageSource(src);
    const failed = this.failedSrc === src && src !== '';
    const alt = this.alt || this.name || msg('Image preview', { id: 'imagePreview.label' });
    const rows = this.metadata(src);
    return html`<figure part="base" class="base">
      <div part="frame" class="frame ${this.checkerboard ? 'checkerboard' : ''}">
        ${
          !src
            ? html`<p part="empty" class="empty">
                ${msg('No image', { id: 'imagePreview.empty' })}
              </p>`
            : !safe
              ? html`<p part="empty" class="empty" role="alert">
                  ${msg('Unsupported image source', { id: 'imagePreview.unsafe' })}
                </p>`
              : failed
                ? html`<p part="empty" class="empty" role="alert">
                    ${msg('Image could not be loaded', { id: 'imagePreview.loadError' })}
                  </p>`
                : html`<img
                    part="image"
                    class="image"
                    src=${src}
                    alt=${alt}
                    draggable="false"
                    @load=${(event: Event) => {
                      const image = event.target as HTMLImageElement;
                      this.naturalWidth = image.naturalWidth || 0;
                      this.naturalHeight = image.naturalHeight || 0;
                    }}
                    @error=${() => {
                      this.failedSrc = src;
                      this.requestUpdate();
                    }}
                  />`
        }
      </div>
      ${
        rows.length > 0
          ? html`<dl
              part="metadata"
              class="metadata"
              aria-label=${msg('Image metadata', { id: 'imagePreview.metadata' })}
            >
              ${rows.map(
                (row) =>
                  html`<div class="metadata-row">
                    <dt>${row.label}</dt>
                    <dd>${row.value}</dd>
                  </div>`,
              )}
            </dl>`
          : nothing
      }
    </figure>`;
  }
}

defineElement('lm-image-preview', LmImagePreview);

declare global {
  interface HTMLElementTagNameMap {
    'lm-image-preview': LmImagePreview;
  }
}
