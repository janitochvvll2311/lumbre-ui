import { css, unsafeCSS, type CSSResult } from 'lit';

const gaps = {
  none: '0',
  xs: 'var(--lm-space-1, 0.25rem)',
  sm: 'var(--lm-space-2, 0.5rem)',
  md: 'var(--lm-space-4, 1rem)',
  lg: 'var(--lm-space-6, 1.5rem)',
  xl: 'var(--lm-space-8, 2rem)',
} as const;

const columns = 12;

function gapRules(): CSSResult {
  return unsafeCSS(
    Object.entries(gaps)
      .map(([gap, value]) => `:host([gap='${gap}']) { --lm-page-grid-gap: ${value}; }`)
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
          `::slotted([data-span='${span}']) { grid-column: span min(${span}, var(--lm-page-columns, ${columns})); }`,
      )
      .join('\n'),
  );
}

export const pageGridStyles = css`
  :host {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: repeat(var(--lm-page-columns, ${columns}), minmax(0, 1fr));
    gap: var(--lm-page-grid-gap, var(--lm-space-6, 1.5rem));
    align-items: stretch;
    inline-size: 100%;
    max-inline-size: var(--lm-content-max, 72rem);
    margin-inline: auto;
    padding-inline: var(--lm-page-gutter, 1.5rem);
    container-type: inline-size;
  }

  :host([data-viewport='tablet']) {
    --lm-page-columns: 8;
    --lm-page-grid-gap: var(--lm-space-5, 1.25rem);
  }

  :host([data-viewport='mobile']) {
    --lm-page-columns: 4;
    --lm-page-grid-gap: var(--lm-space-4, 1rem);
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
