import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import '../file-icon/file-icon.js';
import { filePreviewStyles } from './file-preview.styles.js';

/** Value returned by a preview renderer. Promises are awaited by the host. */
export type FilePreviewRenderResult =
  TemplateResult | Node | string | number | null | undefined | typeof nothing;

/** Context handed to a preview renderer. */
export interface FilePreviewRenderContext {
  /** File being previewed. */
  readonly file: File;
  /** Display name; falls back to `file.name`. */
  readonly name: string;
  /** Accessible description used by the built-in media renderers. */
  readonly alt: string;
  /** Maximum number of bytes read by `readText()`. */
  readonly maxTextLength: number;
  /** Object URL for the current file, created on demand and revoked by the host. */
  objectUrl(): string;
  /** Text content of the current file, read once and cached by the host. */
  readText(): Promise<string>;
  /** Marks the preview as unavailable and shows the icon fallback. */
  fail(): void;
}

/** Extensible file preview renderer. */
export interface FilePreviewRenderer {
  /** Unique identifier used by the `renderer` attribute. */
  id: string;
  /** Higher values are tried first in the global registry. Defaults to `0`. */
  priority?: number;
  /** Returns whether this renderer can preview the file. */
  test(file: File, name: string): boolean;
  /** Returns the preview content, either synchronously or as a promise. */
  render(
    context: FilePreviewRenderContext,
  ): FilePreviewRenderResult | Promise<FilePreviewRenderResult>;
}

const globalRenderers = new Map<string, FilePreviewRenderer>();

/**
 * Registers a preview renderer for every `lm-file-preview` instance.
 *
 * Renderers registered later replace an existing renderer with the same id;
 * ties within the same priority keep their registration order. Instance-level
 * `renderers` always take precedence over the global registry. Returns a
 * disposer that removes this exact renderer.
 */
export function registerFilePreviewRenderer(renderer: FilePreviewRenderer): () => void {
  globalRenderers.set(renderer.id, renderer);
  return () => {
    if (globalRenderers.get(renderer.id) === renderer) globalRenderers.delete(renderer.id);
  };
}

/** Removes a globally registered renderer by id. */
export function unregisterFilePreviewRenderer(id: string): boolean {
  return globalRenderers.delete(id);
}

/** Globally registered renderers sorted by priority, highest first. */
export function getFilePreviewRenderers(): readonly FilePreviewRenderer[] {
  return [...globalRenderers.values()].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
}

function isPromiseLike<T>(value: T | Promise<T>): value is Promise<T> {
  return typeof (value as Promise<T> | undefined)?.then === 'function';
}

function baseMimeType(mimeType: string): string {
  return mimeType.toLowerCase().split(';')[0]?.trim() ?? '';
}

function isTextLikeMime(mimeType: string): boolean {
  const type = baseMimeType(mimeType);
  return (
    type.startsWith('text/') ||
    type === 'application/json' ||
    type === 'application/xml' ||
    type === 'application/xhtml+xml' ||
    type === 'application/javascript' ||
    type === 'application/x-javascript' ||
    type === 'application/yaml' ||
    type === 'application/x-yaml' ||
    type === 'application/toml' ||
    type.endsWith('+json') ||
    type.endsWith('+xml')
  );
}

function displayName(context: FilePreviewRenderContext): string {
  return context.alt || context.name || context.file.name;
}

function fallbackTemplate(
  file: File | null,
  name: string,
  alt: string,
  error = false,
): TemplateResult {
  const label = alt || name || file?.name || '';
  return html`
    <div part="fallback" class="fallback ${error ? 'has-error' : ''}">
      <lm-file-icon
        .file=${file ?? undefined}
        name=${name || file?.name || ''}
        label=${label}
      ></lm-file-icon>
      ${
        error
          ? html`<p part="error" class="error" role="alert">
              ${msg('Preview unavailable', { id: 'filePreview.unavailable' })}
            </p>`
          : nothing
      }
    </div>
  `;
}

const imageRenderer: FilePreviewRenderer = {
  id: 'image',
  test: (file) => baseMimeType(file.type).startsWith('image/'),
  render: (context) => html`
    <img
      part="image"
      class="image"
      src=${context.objectUrl()}
      alt=${displayName(context)}
      @error=${() => context.fail()}
    />
  `,
};

const textRenderer: FilePreviewRenderer = {
  id: 'text',
  test: (file) => isTextLikeMime(file.type),
  render: async (context) => {
    const text = await context.readText();
    return html`<pre part="text" class="text">${text}</pre>`;
  },
};

const audioRenderer: FilePreviewRenderer = {
  id: 'audio',
  test: (file) => baseMimeType(file.type).startsWith('audio/'),
  render: (context) => html`
    <audio
      part="media audio"
      class="audio"
      src=${context.objectUrl()}
      aria-label=${displayName(context)}
      controls
      @error=${() => context.fail()}
    ></audio>
  `,
};

const videoRenderer: FilePreviewRenderer = {
  id: 'video',
  test: (file) => baseMimeType(file.type).startsWith('video/'),
  render: (context) => html`
    <video
      part="media video"
      class="video"
      src=${context.objectUrl()}
      aria-label=${displayName(context)}
      controls
      @error=${() => context.fail()}
    ></video>
  `,
};

const iconRenderer: FilePreviewRenderer = {
  id: 'icon',
  priority: Number.NEGATIVE_INFINITY,
  test: () => true,
  render: (context) => fallbackTemplate(context.file, context.name, context.alt),
};

/** Built-in renderers, checked after globally registered renderers. */
const BUILT_IN_RENDERERS: readonly FilePreviewRenderer[] = [
  imageRenderer,
  textRenderer,
  audioRenderer,
  videoRenderer,
  iconRenderer,
];

function testRenderer(renderer: FilePreviewRenderer, file: File, name: string): boolean {
  try {
    return renderer.test(file, name);
  } catch {
    return false;
  }
}

/**
 * A presentational preview for a local `File`.
 *
 * The host picks a renderer in this order: the explicit `renderer` id, the
 * instance `renderers` array, the global registry sorted by priority, and
 * finally the built-in icon fallback. Image, audio and video renderers receive
 * an object URL created on demand and revoked when the file changes; the text
 * renderer reads a bounded prefix that is cached per file. Any renderer error
 * falls back to `lm-file-icon` with a visible "Preview unavailable" message.
 *
 * @summary Extensible file preview with an icon fallback.
 *
 * @customElement lm-file-preview
 *
 * @part preview - The preview surface.
 * @part image - An image preview.
 * @part text - A text preview.
 * @part media - An audio or video preview.
 * @part fallback - The icon fallback wrapper.
 * @part error - The unavailable message.
 *
 * @cssprop --lm-file-preview-bg - Preview surface background.
 * @cssprop --lm-file-preview-fg - Preview surface text color.
 * @cssprop --lm-file-preview-radius - Preview surface radius.
 * @cssprop --lm-file-preview-min-size - Minimum preview height.
 * @cssprop --lm-file-preview-padding - Padding around text and fallback content.
 */
export class LmFilePreview extends LumbreElement {
  static styles = filePreviewStyles;

  static properties = {
    file: { attribute: false },
    name: { type: String },
    alt: { type: String },
    renderer: { type: String },
    renderers: { attribute: false },
    maxTextLength: { attribute: 'max-text-length', type: Number },
  };

  /** File to preview. Without a file the icon fallback is shown. */
  declare file: File | null;
  /** Display name override; falls back to `file.name`. */
  declare name: string;
  /** Accessible description for media previews and the icon fallback. */
  declare alt: string;
  /** Explicit renderer id. Skips automatic selection. */
  declare renderer: string;
  /** Instance renderers, tried before the global registry. */
  declare renderers: FilePreviewRenderer[];
  /** Maximum number of bytes read by the text renderer. */
  declare maxTextLength: number;

  private renderToken = 0;
  private resourceFile: File | null = null;
  private objectUrlValue: string | undefined;
  private textPromise: Promise<string> | undefined;
  private content: FilePreviewRenderResult;
  private hasContent = false;
  private pending = false;
  private error = false;

  constructor() {
    super();
    this.file = null;
    this.name = '';
    this.alt = '';
    this.renderer = '';
    this.renderers = [];
    this.maxTextLength = 20000;
    this.content = undefined;
    enableLocaleUpdates(this);
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && this.file) {
      this.prepareRender();
      this.requestUpdate();
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.renderToken += 1;
    this.releaseResources();
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    const file = this.file ?? null;
    if (file !== this.resourceFile) {
      this.releaseResources();
      this.resourceFile = file;
    }

    if (changed.has('maxTextLength')) {
      this.textPromise = undefined;
    }

    if (
      changed.has('file') ||
      changed.has('name') ||
      changed.has('alt') ||
      changed.has('renderer') ||
      changed.has('renderers')
    ) {
      this.prepareRender();
    }
  }

  /** Renderer selected for the current file and settings. */
  get selectedRenderer(): FilePreviewRenderer {
    return this.selectRenderer(this.file ?? null);
  }

  private selectRenderer(file: File | null): FilePreviewRenderer {
    const instances = this.renderers ?? [];
    const id = (this.renderer ?? '').trim();

    if (id) {
      const explicit =
        instances.find((renderer) => renderer.id === id) ??
        globalRenderers.get(id) ??
        BUILT_IN_RENDERERS.find((renderer) => renderer.id === id);
      if (explicit) return explicit;
    }

    if (file) {
      const name = this.name || file.name;
      const instanceMatch = instances.find((renderer) => testRenderer(renderer, file, name));
      if (instanceMatch) return instanceMatch;

      const globalMatch = getFilePreviewRenderers().find((renderer) =>
        testRenderer(renderer, file, name),
      );
      if (globalMatch) return globalMatch;

      const builtInMatch = BUILT_IN_RENDERERS.find((renderer) =>
        testRenderer(renderer, file, name),
      );
      if (builtInMatch) return builtInMatch;
    }

    return iconRenderer;
  }

  private prepareRender(): void {
    const token = ++this.renderToken;
    this.content = undefined;
    this.hasContent = false;
    this.pending = false;
    this.error = false;

    const file = this.file;
    if (!file) return;

    const renderer = this.selectRenderer(file);
    const context = this.createContext(file, token);

    let result: FilePreviewRenderResult | Promise<FilePreviewRenderResult>;
    try {
      result = renderer.render(context);
    } catch {
      this.handleFailure(token);
      return;
    }

    if (isPromiseLike(result)) {
      this.pending = true;
      Promise.resolve(result).then(
        (value) => {
          if (token !== this.renderToken) return;
          this.pending = false;
          this.content = value;
          this.hasContent = value !== null && value !== undefined;
          this.requestUpdate();
        },
        () => this.handleFailure(token),
      );
      return;
    }

    this.content = result;
    this.hasContent = result !== null && result !== undefined;
  }

  private createContext(file: File, token: number): FilePreviewRenderContext {
    const name = this.name || file.name;
    return {
      file,
      name,
      alt: this.alt || name,
      maxTextLength: this.maxTextLength,
      objectUrl: () => this.objectUrlFor(file, token),
      readText: () => this.readTextFor(file, token),
      fail: () => this.handleFailure(token),
    };
  }

  private objectUrlFor(file: File, token: number): string {
    if (token !== this.renderToken || file !== this.file) {
      throw new Error('Stale file preview renderer');
    }

    if (!this.objectUrlValue) {
      if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
        throw new Error('Object URLs are not available');
      }
      this.objectUrlValue = URL.createObjectURL(file);
    }
    return this.objectUrlValue;
  }

  private readTextFor(file: File, token: number): Promise<string> {
    if (token !== this.renderToken || file !== this.file) {
      return Promise.reject(new Error('Stale file preview renderer'));
    }

    if (!this.textPromise) {
      const limit = Math.max(0, Math.floor(this.maxTextLength));
      this.textPromise = file.slice(0, limit).text();
    }
    return this.textPromise;
  }

  private handleFailure(token: number): void {
    if (token !== this.renderToken) return;
    this.pending = false;
    this.error = true;
    this.hasContent = false;
    this.content = undefined;
    this.requestUpdate();
  }

  private releaseResources(): void {
    if (this.objectUrlValue) {
      URL.revokeObjectURL(this.objectUrlValue);
      this.objectUrlValue = undefined;
    }
    this.textPromise = undefined;
  }

  protected render() {
    const fallback = fallbackTemplate(
      this.file ?? null,
      this.name || this.file?.name || '',
      this.alt,
      this.error,
    );

    return html`<div part="preview" class="preview" aria-busy=${this.pending ? 'true' : nothing}>
      ${this.error || !this.hasContent ? fallback : this.content}
    </div>`;
  }
}

defineElement('lm-file-preview', LmFilePreview);

declare global {
  interface HTMLElementTagNameMap {
    'lm-file-preview': LmFilePreview;
  }
}
