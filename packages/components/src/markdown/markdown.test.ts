import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MarkdownParser } from './ast.js';
import { LmMarkdown } from './markdown.js';

function createMarkdown(options: Partial<LmMarkdown> = {}): LmMarkdown {
  const markdown = document.createElement('lm-markdown') as LmMarkdown;
  Object.assign(markdown, options);
  document.body.append(markdown);
  return markdown;
}

function shadow(markdown: LmMarkdown): ShadowRoot {
  if (!markdown.shadowRoot) throw new Error('Missing shadow root');
  return markdown.shadowRoot;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('lm-markdown', () => {
  it('renders semantic headings, paragraphs and emphasis', async () => {
    const markdown = createMarkdown({
      markdown: '# Title\n\nHello **world** and *friends*.',
    });
    await markdown.updateComplete;

    expect(shadow(markdown).querySelector('h1')?.textContent).toBe('Title');
    expect(shadow(markdown).querySelector('p strong')?.textContent).toBe('world');
    expect(shadow(markdown).querySelector('p em')?.textContent).toBe('friends');
  });

  it('renders tight and loose lists differently', async () => {
    const tight = createMarkdown({ markdown: '- One\n- Two' });
    await tight.updateComplete;
    expect(shadow(tight).querySelector('li > p')).toBeNull();

    tight.markdown = '- One\n\n- Two';
    await tight.updateComplete;
    expect(shadow(tight).querySelector('li > p')).not.toBeNull();

    tight.markdown = '3. Three';
    await tight.updateComplete;
    expect(shadow(tight).querySelector('ol')?.getAttribute('start')).toBe('3');
  });

  it('renders fenced code with lm-code', async () => {
    const markdown = createMarkdown({ markdown: '```ts\nconst a = 1;\n```' });
    await markdown.updateComplete;

    const code = shadow(markdown).querySelector<HTMLElement & { code: string }>('lm-code');
    expect(code).not.toBeNull();
    expect(code?.code).toBe('const a = 1;');
    expect(code?.getAttribute('language')).toBe('ts');
    expect(code?.hasAttribute('copy')).toBe(true);
  });

  it('renders links and images with a safe URL policy', async () => {
    const markdown = createMarkdown({
      markdown:
        '[safe](https://example.com "Home") [bad](javascript:alert(1)) ![alt](/image.png) ![bad](data:image/png;base64,x)',
    });
    await markdown.updateComplete;

    const links = shadow(markdown).querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute('href')).toBe('https://example.com');
    expect(links[0]?.getAttribute('title')).toBe('Home');

    const images = shadow(markdown).querySelectorAll('img');
    expect(images).toHaveLength(1);
    expect(images[0]?.getAttribute('src')).toBe('/image.png');
    expect(images[0]?.getAttribute('alt')).toBe('alt');
    expect(shadow(markdown).textContent).toContain('bad');
    expect(shadow(markdown).textContent).not.toContain('data:image');
  });

  it('escapes raw HTML instead of injecting it', async () => {
    const source = '<script>alert(1)</script>';
    const markdown = createMarkdown({ markdown: source });
    await markdown.updateComplete;

    expect(shadow(markdown).querySelector('script')).toBeNull();
    expect(shadow(markdown).textContent).toContain(source);
  });

  it('renders autolinks, escapes and hard breaks', async () => {
    const markdown = createMarkdown({
      markdown: '<https://example.com>\n\\*not em\\*  \nnext',
    });
    await markdown.updateComplete;

    expect(shadow(markdown).querySelector('a')?.getAttribute('href')).toBe('https://example.com');
    expect(shadow(markdown).textContent).toContain('*not em*');
    expect(shadow(markdown).querySelector('br')).not.toBeNull();
  });

  it('labels the preview region', async () => {
    const markdown = createMarkdown({ markdown: 'Hello', label: 'Readme' });
    await markdown.updateComplete;

    const base = shadow(markdown).querySelector('[part~="base"]');
    expect(base?.getAttribute('role')).toBe('region');
    expect(base?.getAttribute('aria-label')).toBe('Readme');
  });

  it('uses a custom parser', async () => {
    const parser: MarkdownParser = {
      id: 'custom',
      parse: () => [
        {
          type: 'paragraph',
          children: [{ type: 'text', value: 'custom output' }],
        },
      ],
    };
    const markdown = createMarkdown({ markdown: 'ignored', parser });
    await markdown.updateComplete;

    expect(shadow(markdown).textContent).toContain('custom output');
  });

  it('falls back to the source when a parser throws', async () => {
    const parser: MarkdownParser = {
      id: 'broken',
      parse: () => {
        throw new Error('boom');
      },
    };
    const markdown = createMarkdown({ markdown: '# raw source' });
    await markdown.updateComplete;
    const listener = vi.fn();
    markdown.addEventListener('lm-error', listener);

    markdown.parser = parser;
    await markdown.updateComplete;

    expect(listener).toHaveBeenCalledTimes(1);
    const fallback = shadow(markdown).querySelector('[part~="fallback"]');
    expect(fallback?.textContent).toContain('# raw source');
  });

  it('renders nothing for empty source', async () => {
    const markdown = createMarkdown({ markdown: '' });
    await markdown.updateComplete;

    expect(shadow(markdown).querySelector('[part~="content"]')?.textContent?.trim()).toBe('');
  });
});
