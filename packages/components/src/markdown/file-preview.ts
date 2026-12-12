import { html } from 'lit';
import type { FilePreviewRenderer } from '../file-preview/file-preview.js';
import './markdown.js';

const MARKDOWN_EXTENSIONS = /\.(?:md|markdown|mdx)$/i;

/**
 * Creates a file-preview renderer for Markdown files.
 *
 * The renderer uses the host's bounded text read, so large files are truncated
 * by `lm-file-preview` before parsing. Register it explicitly:
 *
 * ```ts
 * import { registerFilePreviewRenderer } from '@lumbre-ui/components/file-preview';
 * import { createMarkdownFilePreviewRenderer } from '@lumbre-ui/components/markdown';
 *
 * registerFilePreviewRenderer(createMarkdownFilePreviewRenderer());
 * ```
 */
export function createMarkdownFilePreviewRenderer(): FilePreviewRenderer {
  return {
    id: 'markdown',
    priority: 20,
    test(file, name) {
      return (
        file.type === 'text/markdown' ||
        file.type === 'text/x-markdown' ||
        MARKDOWN_EXTENSIONS.test(name)
      );
    },
    async render(context) {
      const source = await context.readText();
      return html`<lm-markdown .markdown=${source}></lm-markdown>`;
    },
  };
}
