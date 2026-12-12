import { afterEach, describe, expect, it } from 'vitest';
import type { DocPage } from './generated/docs.js';
import { hydrateCodeBlocks } from './code-blocks.js';
import { renderMarkdown } from './markdown.js';

function page(markdown: string): DocPage {
  return {
    slug: 'guides/example',
    source: 'docs/example.md',
    title: 'Example',
    group: 'guides',
    markdown,
  };
}

function renderInto(markdown: string): HTMLElement {
  const container = document.createElement('div');
  container.innerHTML = renderMarkdown(page(markdown));
  document.body.append(container);
  return container;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('hydrateCodeBlocks', () => {
  it('replaces fenced code with lm-code and keeps the language', () => {
    const container = renderInto('```ts\nconst answer = 42;\n```');

    expect(hydrateCodeBlocks(container)).toBe(1);

    const code = container.querySelector('lm-code');
    expect(code).not.toBeNull();
    expect(code?.code).toBe('const answer = 42;');
    expect(code?.language).toBe('ts');
    expect(code?.copy).toBe(true);
    expect(code?.lineNumbers).toBe(true);
    expect(container.querySelector('pre')).toBeNull();
  });

  it('leaves unlabeled blocks without line numbers', () => {
    const container = renderInto('```\nplain text\n```');

    hydrateCodeBlocks(container);

    const code = container.querySelector('lm-code');
    expect(code?.language).toBe('');
    expect(code?.lineNumbers).toBe(false);
    expect(code?.copy).toBe(true);
  });

  it('keeps heading ids, link rewriting and table wrapping', () => {
    const container = renderInto(
      '# Title\n\nSee [Markdown](./components/markdown.md).\n\n| A | B |\n| - | - |\n| 1 | 2 |\n',
    );

    hydrateCodeBlocks(container);

    expect(container.querySelector('h1')?.id).toBe('title');
    expect(container.querySelector('a')?.getAttribute('href')).toBe('#/components/markdown');
    expect(container.querySelector('.table-wrap table')).not.toBeNull();
  });

  it('escapes markup inside code and is idempotent', () => {
    const container = renderInto('```html\n<lm-button>Save</lm-button>\n```');

    hydrateCodeBlocks(container);
    hydrateCodeBlocks(container);

    const blocks = container.querySelectorAll('lm-code');
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.code).toBe('<lm-button>Save</lm-button>');
    expect(container.querySelector('button')).toBeNull();
  });

  it('does not touch inline code', () => {
    const container = renderInto('Inline `code` here.');

    hydrateCodeBlocks(container);

    expect(container.querySelector('p code')?.textContent).toBe('code');
    expect(container.querySelector('lm-code')).toBeNull();
  });
});
