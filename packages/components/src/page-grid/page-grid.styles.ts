import { css, unsafeCSS, type CSSResult } from 'lit';
import { layoutGaps } from '../layout/shared.js';

const columns = 12;
const columnCount = `var(--lm-page-columns, var(--lm-page-columns-default, ${columns}))`;

function gapRules(): CSSResult {
  return unsafeCSS(
    Object.entries(layoutGaps)
      .map(([gap, value]) => `:host([gap='${gap}']) { --lm-page-grid-gap-default: ${value}; }`)
      .join('\n'),
  );
}

/**
 * Spans are clamped with `min()` against the current column count, so a
 * desktop `span="8"` becomes full width on mobile instead of creating
 * implicit columns.
 */
function spanRules(): CSSResult {
  return unsafeCSS(
    Array.from({ length: columns }, (_, index) => index + 1)
      .map(
        (span) =>
          `::slotted([data-span='${span}']) { grid-column: span min(${span}, ${columnCount}); }`,
      )
      .join('\n'),
  );
}

export const pageGridStyles = css`
  :host {
    box-sizing: border-box;
    display: grid;

    --lm-page-columns-default: ${columns};
    --lm-page-grid-gap-default: var(--lm-space-6, 1.5rem);

    grid-template-columns: repeat(
      var(--lm-page-columns, var(--lm-page-columns-default, 12)),
      minmax(0, 1fr)
    );
    gap: var(--lm-page-grid-gap, var(--lm-page-grid-gap-default));
    align-items: stretch;
    inline-size: 100%;
    max-inline-size: var(--lm-content-max, 72rem);
    margin-inline: auto;
    padding-inline: var(--lm-page-gutter, 1.5rem);
    container-type: inline-size;
  }

  :host([data-viewport='tablet']) {
    --lm-page-columns-default: 8;
    --lm-page-grid-gap-default: var(--lm-space-5, 1.25rem);
  }

  :host([data-viewport='mobile']) {
    --lm-page-columns-default: 4;
    --lm-page-grid-gap-default: var(--lm-space-4, 1rem);
  }

  :host([container='none']) {
    container-type: normal;
  }

  ::slotted(*) {
    grid-column: 1 / -1;
    min-inline-size: 0;
  }

  ${gapRules()}
  ${spanRules()}
`;
