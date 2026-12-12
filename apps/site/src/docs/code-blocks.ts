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
 * @param root Container to upgrade. The whole main region works as well as a
 * single documentation article.
 * @returns Number of upgraded blocks.
 */
export function hydrateCodeBlocks(root: ParentNode): number {
  let upgraded = 0;

  for (const pre of root.querySelectorAll<HTMLElement>('pre')) {
    if (pre.closest('lm-code')) continue;
    const code = pre.querySelector<HTMLElement>(':scope > code');
    if (!code) continue;

    const languageClass = [...code.classList].find((name) => name.startsWith('language-'));
    const language = languageClass?.slice('language-'.length) ?? '';
    const source = (code.textContent ?? '').replace(/\n$/, '');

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
