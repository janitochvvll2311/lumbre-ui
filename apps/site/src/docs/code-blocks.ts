import { registerCodeHighlighter } from '@lumbre-ui/components/code';
import {
  cssHighlighter,
  diffHighlighter,
  htmlHighlighter,
  javascriptHighlighter,
  jsonHighlighter,
  litHighlighter,
  scssHighlighter,
  shellHighlighter,
  sqlHighlighter,
  typescriptHighlighter,
  xmlHighlighter,
} from '@lumbre-ui/components/code/highlighters';
import type { LmCode } from '@lumbre-ui/components/code';
import { createCodeGroup, isTabbedPage } from './code-tabs.js';
import { isComponentUsage } from './frameworks.js';

/**
 * The documentation site loads the opt-in catalog once. Registration is
 * id-based, so a second evaluation replaces the previous entry instead of
 * stacking duplicates during HMR.
 */
for (const highlighter of [
  javascriptHighlighter,
  typescriptHighlighter,
  jsonHighlighter,
  cssHighlighter,
  scssHighlighter,
  htmlHighlighter,
  xmlHighlighter,
  litHighlighter,
  shellHighlighter,
  sqlHighlighter,
  diffHighlighter,
]) {
  registerCodeHighlighter(highlighter);
}

/**
 * Replaces plain `pre > code` blocks with `lm-code` instances.
 *
 * Markdown rendering keeps producing its escaped HTML so headings, links and
 * tables are normalized the same way. This pass runs after Lit commits the
 * page and moves the text into the component property, where highlighting,
 * copy and line numbers live.
 *
 * On pages opted into framework tabs, HTML fences that actually use a component
 * become a four-panel code group instead of a single block.
 *
 * @param root Container to upgrade. The whole main region works as well as a
 * single documentation article.
 * @param options Page context used to decide whether examples get code groups.
 * @returns Number of upgraded blocks.
 */
export function hydrateCodeBlocks(root: ParentNode, options: { page?: string } = {}): number {
  let upgraded = 0;
  let groups = 0;

  for (const pre of root.querySelectorAll<HTMLElement>('pre')) {
    if (pre.closest('lm-code')) continue;
    const code = pre.querySelector<HTMLElement>(':scope > code');
    if (!code) continue;

    const languageClass = [...code.classList].find((name) => name.startsWith('language-'));
    const language = languageClass?.slice('language-'.length) ?? '';
    const source = (code.textContent ?? '').replace(/\n$/, '');

    if (language === 'html' && isTabbedPage(options.page) && isComponentUsage(source)) {
      pre.replaceWith(createCodeGroup(source, groups));
      groups += 1;
      upgraded += 1;
      continue;
    }

    const block = document.createElement('lm-code') as LmCode;
    block.code = source;
    block.language = language;
    block.copy = true;
    block.lineNumbers = Boolean(language);

    pre.replaceWith(block);
    upgraded += 1;
  }

  return upgraded;
}
