import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './markdown.js';
import type { LmMarkdown } from './markdown.js';
import { markdownStyles } from './markdown.styles.js';

const SOURCE = `# Markdown preview

A paragraph with **strong**, *emphasis*, \`inline code\` and a [link](https://example.com).

> A quote with **content**.

- One
- Two
  - Nested

3. Three
4. Four

\`\`\`ts
const answer = 42;
\`\`\`

![Alt](/image.png)

---
`;

function createMarkdown(markdown = SOURCE): LmMarkdown {
  const main = document.createElement('main');
  main.style.inlineSize = '560px';
  const element = document.createElement('lm-markdown') as LmMarkdown;
  element.label = 'Markdown preview';
  element.markdown = markdown;
  main.append(element);
  document.body.append(main);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-markdown in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const markdown = createMarkdown();
    await markdown.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await markdown.updateComplete;
      await expectAxeClean();
    }
  });

  it('has no axe violations with raw HTML and unsafe links', async () => {
    const markdown = createMarkdown(
      '<script>alert(1)</script>\n\n[bad](javascript:alert(1))\n\n![bad](data:image/png;base64,x)',
    );
    await markdown.updateComplete;

    await expectAxeClean();
    expect(markdown.shadowRoot?.querySelector('script')).toBeNull();
    expect(markdown.shadowRoot?.querySelector('a')).toBeNull();
  });

  it('has no axe violations in RTL', async () => {
    document.documentElement.dir = 'rtl';
    const markdown = createMarkdown();
    await markdown.updateComplete;

    await expectAxeClean();
  });

  it('renders a fenced code block with lm-code', async () => {
    const markdown = createMarkdown('```ts\nconst answer = 42;\n```');
    await markdown.updateComplete;

    const code = markdown.shadowRoot?.querySelector('lm-code');
    expect(code).not.toBeNull();
    await (code as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    expect(code?.shadowRoot?.textContent).toContain('const answer = 42;');
  });

  it('keeps images inside the available width', async () => {
    const markdown = createMarkdown('![Wide](data:image/png;base64,aaaa)');
    await markdown.updateComplete;

    expect(markdown.shadowRoot?.querySelector('img')).toBeNull();
  });

  it('supports a mobile RTL container, safe parser fallback and forced-colors CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const markdown = createMarkdown();
    const main = markdown.parentElement;
    if (main) main.style.inlineSize = '100%';
    await markdown.updateComplete;

    expect(markdown.matches(':dir(rtl)')).toBe(true);
    expect(markdown.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );

    markdown.parser = {
      id: 'broken',
      parse: () => {
        throw new Error('parser failed');
      },
    };
    markdown.markdown = '# Raw fallback';
    await markdown.updateComplete;
    const fallback = markdown.shadowRoot?.querySelector('[part~="fallback"]');
    expect(fallback?.textContent).toContain('# Raw fallback');
    expect(Array.from(fallback?.children ?? [])).toHaveLength(0);

    const styles = markdownStyles.cssText;
    expect(styles).toContain('padding-inline-start');
    expect(styles).toContain('border-inline-start');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Canvas');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
  });
});
