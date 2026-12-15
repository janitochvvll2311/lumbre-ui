import { css } from 'lit';

export const calendarStyles = css`
  :host {
    display: block;
    color: var(--lm-calendar-fg, var(--lm-color-text, #16181d));

    --lm-calendar-day-size: 2.25rem;
    --lm-calendar-gap: 2px;
    --lm-calendar-row-gap: 4px;
    --lm-calendar-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-calendar-fg: var(--lm-color-text, #16181d);
    --lm-calendar-muted: var(--lm-color-text-muted, #5b6472);
    --lm-calendar-selected-bg: var(--lm-color-accent, #4666e0);
    --lm-calendar-selected-fg: var(--lm-color-on-accent, #ffffff);
    --lm-calendar-today-color: var(--lm-color-accent-text, #2a3f9e);
    --lm-calendar-hover: var(--lm-color-surface-sunken, #eceff4);
    --lm-calendar-radius: var(--lm-radius-sm, 0.375rem);
    --lm-calendar-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-calendar-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-calendar-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .base {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: max-content;
    max-inline-size: 100%;
    padding: var(--lm-space-2, 0.5rem);
    border-radius: var(--lm-calendar-radius);
    background: var(--lm-calendar-bg);
    font-family: var(--lm-calendar-font-family);
    font-size: var(--lm-calendar-font-size);
    line-height: var(--lm-calendar-line-height);
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
  }

  .month {
    flex: 1;
    color: var(--lm-calendar-fg);
    font-weight: var(--lm-weight-semibold, 600);
    text-align: center;
  }

  .nav {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: max(var(--lm-touch-target, 0px), 2rem);
    block-size: max(var(--lm-touch-target, 0px), 2rem);
    padding: 0;
    border: 0;
    border-radius: var(--lm-calendar-radius);
    background: transparent;
    color: var(--lm-calendar-fg);
    cursor: pointer;
  }

  .nav:hover {
    background: var(--lm-calendar-hover);
  }

  .nav:focus-visible,
  .day:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .chevron {
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-block-start: 2px solid currentColor;
    border-inline-end: 2px solid currentColor;
  }

  .chevron.previous {
    transform: rotate(-135deg);
  }

  .chevron.next {
    transform: rotate(45deg);
  }

  :host(:dir(rtl)) .chevron.previous {
    transform: rotate(135deg);
  }

  :host(:dir(rtl)) .chevron.next {
    transform: rotate(-45deg);
  }

  .weeks {
    display: flex;
    flex-direction: column;
    /* Weeks stay separated vertically; columns inside a week touch. */
    gap: var(--lm-calendar-row-gap);
  }

  .weekdays,
  .week {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }

  .weekdays {
    gap: var(--lm-calendar-gap);
  }

  .week {
    /* Adjacent range days must touch so the highlight reads as one band. */
    column-gap: 0;
  }

  .weekday {
    display: flex;
    align-items: center;
    justify-content: center;
    block-size: 2rem;
    color: var(--lm-calendar-muted);
    font-size: var(--lm-text-xs-size, 0.75rem);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-text-xs-line, 1rem);
    text-transform: capitalize;
  }

  .day {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: var(--lm-calendar-day-size);
    min-block-size: max(var(--lm-touch-target, 0px), var(--lm-calendar-day-size));
    padding: 0;
    border: 0;
    border-radius: var(--lm-calendar-radius);
    background: transparent;
    color: var(--lm-calendar-fg);
    font-family: inherit;
    font-size: inherit;
    line-height: inherit;
    cursor: pointer;
    font-variant-numeric: tabular-nums;
  }

  .day:hover {
    background: var(--lm-calendar-hover);
  }

  .day.outside {
    color: var(--lm-calendar-muted);
  }

  .day.today {
    box-shadow: inset 0 0 0 1px var(--lm-calendar-today-color);
    color: var(--lm-calendar-today-color);
    font-weight: var(--lm-weight-semibold, 600);
  }

  .day.selected,
  .day.selected:hover,
  .day.range-start,
  .day.range-end {
    background: var(--lm-calendar-selected-bg);
    color: var(--lm-calendar-selected-fg);
    box-shadow: none;
    font-weight: var(--lm-weight-semibold, 600);
  }

  .day.in-range {
    --lm-calendar-band: var(--lm-calendar-range-bg, var(--lm-color-accent-soft, #e7ecff));

    border-radius: 0;
    background: var(--lm-calendar-band);
    color: var(--lm-calendar-range-fg, var(--lm-color-accent-text, #2a3f9e));
    box-shadow:
      -0.5px 0 0 var(--lm-calendar-band),
      0.5px 0 0 var(--lm-calendar-band);
  }

  .day.in-range:hover {
    background: color-mix(
      in srgb,
      var(--lm-calendar-range-bg, var(--lm-color-accent-soft, #e7ecff)) 88%,
      var(--lm-color-text, #16181d)
    );
  }

  .day.range-start {
    border-start-start-radius: var(--lm-calendar-radius);
    border-end-start-radius: var(--lm-calendar-radius);
  }

  .day.range-start:not(.range-end) {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  .day.range-end {
    border-start-end-radius: var(--lm-calendar-radius);
    border-end-end-radius: var(--lm-calendar-radius);
  }

  .day.range-end:not(.range-start) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .day.range-start:not(.range-end) {
    box-shadow: 0.5px 0 0 var(--lm-calendar-band);
  }

  .day.range-end:not(.range-start) {
    box-shadow: -0.5px 0 0 var(--lm-calendar-band);
  }

  .day.range-start.range-end {
    border-radius: var(--lm-calendar-radius);
    box-shadow: none;
  }

  .day.disabled {
    color: var(--lm-calendar-muted);
    cursor: not-allowed;
    opacity: 0.45;
  }

  .day.disabled:hover {
    background: transparent;
  }

  @media (forced-colors: active) {
    .day.selected {
      border: 2px solid Highlight;
      background: Highlight;
      color: HighlightText;
    }

    .day.today {
      border: 1px solid CanvasText;
    }

    .day.disabled {
      color: GrayText;
    }

    .nav {
      border: 1px solid ButtonText;
    }
  }
`;
