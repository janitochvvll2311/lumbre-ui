import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './code.js';
import { registerCodeHighlighter, unregisterCodeHighlighter } from './tokens.js';
import { typescriptHighlighter } from './highlighters/js-ts.js';
import type { LmCode } from './code.js';
import { codeStyles } from './code.styles.js';

let disposeHighlighter: (() => void) | undefined;

function useTypeScript(): void {
  disposeHighlighter?.();
  disposeHighlighter = registerCodeHighlighter(typescriptHighlighter);
}

function createCode(options: Partial<LmCode> = {}): LmCode {
  const main = document.createElement('main');
  main.style.inlineSize = '320px';
  const code = document.createElement('lm-code') as LmCode;
  Object.assign(code, options);
  main.append(code);
  document.body.append(main);
  return code;
}

function scrollerOf(code: LmCode): HTMLElement {
  const scroller = code.shadowRoot?.querySelector('lm-scrollbar');
  const viewport = scroller?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]');
  if (!viewport) throw new Error('Missing code viewport');
  return viewport;
}

afterEach(() => {
  disposeHighlighter?.();
  disposeHighlighter = undefined;
  unregisterCodeHighlighter('typescript');
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-code in the browser', () => {
  it('renders plain text when no highlighter is registered', async () => {
    const source = 'const answer = 42;\nconsole.log(answer);';
    const code = createCode({
      code: source,
      language: 'typescript',
      lineNumbers: true,
      copy: true,
    });
    await code.updateComplete;

    const rendered = code.shadowRoot?.querySelector('[part~="code"]');
    expect(rendered?.textContent).toBe(source);
    expect(code.shadowRoot?.querySelectorAll('.token:not(.token-plain)')).toHaveLength(0);
    await expectAxeClean();
  });

  it('has no axe violations in light and dark themes', async () => {
    useTypeScript();
    const code = createCode({
      code: 'const answer = 42;\nconsole.log(answer);',
      language: 'typescript',
      lineNumbers: true,
      copy: true,
      label: 'Example code',
    });
    await code.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await code.updateComplete;
      await expectAxeClean();
    }
  });

  it('has no axe violations with wrapping', async () => {
    const code = createCode({
      code: 'a very long line that wraps inside the available space and keeps the content readable',
      wrap: true,
    });
    await code.updateComplete;

    await expectAxeClean();
  });

  it('keeps highlighted tokens at AA contrast in light and dark themes', async () => {
    useTypeScript();
    const code = createCode({
      code: "interface User {\n  name: string;\n}\n\nconst user: User = { name: 'Ada' };\nconsole.log(user.name);",
      language: 'typescript',
      lineNumbers: true,
      copy: true,
    });
    await code.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await code.updateComplete;
      await expectAxeClean();
    }
  });

  it('aligns the gutter with code lines', async () => {
    const code = createCode({
      code: 'a\nb\nc',
      lineNumbers: true,
    });
    await code.updateComplete;

    const gutter = code.shadowRoot?.querySelector<HTMLElement>('[part~="gutter"]');
    const lines = gutter?.querySelectorAll<HTMLElement>('.gutter-line');
    expect(lines).toHaveLength(3);

    const first = lines?.[0]?.getBoundingClientRect();
    const second = lines?.[1]?.getBoundingClientRect();
    const pre = code.shadowRoot?.querySelector<HTMLElement>('[part~="pre"]');
    const preRect = pre?.getBoundingClientRect();
    const lineHeight = parseFloat(getComputedStyle(lines?.[0] ?? gutter!).lineHeight);

    expect(first?.height).toBeCloseTo(lineHeight, 0);
    expect((second?.top ?? 0) - (first?.top ?? 0)).toBeCloseTo(lineHeight, 0);
    expect(Math.abs((first?.top ?? 0) - (preRect?.top ?? 0))).toBeLessThan(20);
  });

  it('keeps the gutter visible while scrolling long lines', async () => {
    const code = createCode({
      code: 'x'.repeat(400),
      lineNumbers: true,
    });
    await code.updateComplete;

    const viewport = scrollerOf(code);
    expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth);

    viewport.scrollLeft = 120;
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const gutter = code.shadowRoot?.querySelector<HTMLElement>('[part~="gutter"]');
    const gutterRect = gutter?.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();

    expect(Math.abs((gutterRect?.left ?? 0) - viewportRect.left)).toBeLessThan(2);
  });

  it('hides the gutter when wrapping', async () => {
    const code = createCode({
      code: 'one long line that needs to wrap',
      lineNumbers: true,
      wrap: true,
    });
    await code.updateComplete;

    expect(code.shadowRoot?.querySelector('[part~="gutter"]')).toBeNull();
  });

  it('scrolls horizontally inside a narrow container', async () => {
    const code = createCode({ code: 'const longName = "' + 'a'.repeat(200) + '";' });
    await code.updateComplete;

    const viewport = scrollerOf(code);
    expect(viewport.scrollWidth).toBeGreaterThan(viewport.clientWidth);
  });

  it('supports RTL layout and keeps the gutter accessible', async () => {
    useTypeScript();
    document.documentElement.dir = 'rtl';
    const code = createCode({
      code: 'const answer = 42;',
      language: 'typescript',
      lineNumbers: true,
      copy: true,
      label: 'Código de ejemplo',
    });
    await code.updateComplete;

    await expectAxeClean();
    expect(code.shadowRoot?.querySelectorAll('.gutter-line')).toHaveLength(1);
  });

  it('localizes copy controls and supports RTL, mobile widths and forced colors', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const code = createCode({
      code: 'const answer = 42;',
      language: 'typescript',
      lineNumbers: true,
      copy: true,
    });
    await code.updateComplete;

    const copy = code.shadowRoot?.querySelector<HTMLButtonElement>('.copy');
    expect(copy?.getAttribute('aria-label')).toBe('Copiar código');
    expect(copy?.textContent).toContain('Copiar');
    expect(code.matches(':dir(rtl)')).toBe(true);
    expect(code.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = codeStyles.cssText;
    expect(styles).toContain('padding-inline');
    expect(styles).toContain('inset-inline-start');
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
