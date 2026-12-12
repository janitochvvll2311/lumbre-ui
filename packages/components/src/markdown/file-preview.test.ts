import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'lit';
import type { FilePreviewRenderContext } from '../file-preview/file-preview.js';
import { createMarkdownFilePreviewRenderer } from './file-preview.js';

function context(name: string, type: string, text: string): FilePreviewRenderContext {
  const file = new File([text], name, { type });
  return {
    file,
    name,
    alt: name,
    maxTextLength: 20000,
    objectUrl: () => '',
    readText: vi.fn().mockResolvedValue(text),
    fail: vi.fn(),
  };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('createMarkdownFilePreviewRenderer', () => {
  it('matches Markdown names and MIME types', () => {
    const renderer = createMarkdownFilePreviewRenderer();

    expect(renderer.id).toBe('markdown');
    expect(renderer.priority).toBe(20);
    expect(renderer.test(new File([], 'README.md', { type: 'text/plain' }), 'README.md')).toBe(
      true,
    );
    expect(renderer.test(new File([], 'notes.markdown'), 'notes.markdown')).toBe(true);
    expect(renderer.test(new File([''], 'file', { type: 'text/markdown' }), 'file')).toBe(true);
    expect(renderer.test(new File([], 'notes.txt', { type: 'text/plain' }), 'notes.txt')).toBe(
      false,
    );
  });

  it('renders the file text with lm-markdown', async () => {
    const renderer = createMarkdownFilePreviewRenderer();
    const previewContext = context('README.md', 'text/markdown', '# Hello\n\n**World**');
    const container = document.createElement('div');
    document.body.append(container);

    render(await renderer.render(previewContext), container);
    const markdown = container.querySelector('lm-markdown') as
      (HTMLElement & { updateComplete: Promise<unknown> }) | null;
    expect(markdown).not.toBeNull();
    await markdown?.updateComplete;

    expect(markdown?.shadowRoot?.querySelector('h1')?.textContent).toBe('Hello');
    expect(markdown?.shadowRoot?.querySelector('strong')?.textContent).toBe('World');
    expect(previewContext.readText).toHaveBeenCalledTimes(1);
  });
});
