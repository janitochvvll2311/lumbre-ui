import { unsafeCSS, type CSSResult } from 'lit';

/** Spacing scale shared by the layout primitives. */
export type LayoutGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Cross-axis alignment accepted by the layout primitives. */
export type LayoutAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';

/** Main-axis distribution accepted by the layout primitives. */
export type LayoutJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

/** Whether the primitive is a size container for its descendants. */
export type LayoutContainer = 'inline-size' | 'none';

/** Spacing scale shared by the layout primitives. */
export const layoutGaps: Record<LayoutGap, string> = {
  none: '0',
  xs: 'var(--lm-space-1, 0.25rem)',
  sm: 'var(--lm-space-2, 0.5rem)',
  md: 'var(--lm-space-4, 1rem)',
  lg: 'var(--lm-space-6, 1.5rem)',
  xl: 'var(--lm-space-8, 2rem)',
};

const aligns: Record<LayoutAlign, string> = {
  start: 'start',
  center: 'center',
  end: 'end',
  stretch: 'stretch',
  baseline: 'baseline',
};

const justifies: Record<LayoutJustify, string> = {
  start: 'start',
  center: 'center',
  end: 'end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
};

/**
 * Declarations for `gap`, `align` and (optionally) `justify`.
 *
 * Custom properties are scoped per primitive so nested layouts do not inherit
 * each other's spacing or alignment.
 */
export function gapAlignmentStyles(
  prefix: 'lm-stack' | 'lm-cluster' | 'lm-grid',
  defaultAlign: LayoutAlign,
  includeJustify = true,
): CSSResult {
  const gapRules = (Object.keys(layoutGaps) as LayoutGap[])
    .map((gap) => `:host([gap='${gap}']) { --${prefix}-gap: ${layoutGaps[gap]}; }`)
    .join('\n');

  const alignRules = (Object.keys(aligns) as LayoutAlign[])
    .map((align) => `:host([align='${align}']) { --${prefix}-align: ${aligns[align]}; }`)
    .join('\n');

  const justifyRules = includeJustify
    ? (Object.keys(justifies) as LayoutJustify[])
        .map(
          (justify) =>
            `:host([justify='${justify}']) { --${prefix}-justify: ${justifies[justify]}; }`,
        )
        .join('\n')
    : '';

  return unsafeCSS(`
    :host {
      --${prefix}-gap: ${layoutGaps.md};
      --${prefix}-align: ${aligns[defaultAlign]};
      ${includeJustify ? `--${prefix}-justify: ${justifies.start};` : ''}
    }

    ${gapRules}
    ${alignRules}
    ${justifyRules}
  `);
}
