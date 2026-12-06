import { css } from 'lit';

export const tooltipStyles = css`
  :host {
    display: inline-flex;
    --lm-tooltip-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-tooltip-color: var(--lm-color-text, #16181d);
    --lm-tooltip-border: var(--lm-color-border, #dfe3ea);
    --lm-tooltip-padding: var(--lm-space-2, 0.5rem);
    --lm-tooltip-radius: var(--lm-radius-sm, 0.375rem);
    --lm-tooltip-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-tooltip-line: var(--lm-text-sm-line, 1.125rem);

    --lm-floating-surface-bg: var(--lm-tooltip-bg);
    --lm-floating-surface-color: var(--lm-tooltip-color);
    --lm-floating-surface-radius: var(--lm-tooltip-radius);
    --lm-floating-surface-shadow: 0 4px 12px rgb(0 0 0 / 0.18);
    --lm-floating-z: 60;
  }

  .tooltip {
    max-inline-size: 18rem;
    padding: var(--lm-tooltip-padding);
    border: 1px solid var(--lm-tooltip-border);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-tooltip-font-size);
    line-height: var(--lm-tooltip-line);
    overflow-wrap: anywhere;
  }

  @media (prefers-reduced-motion: no-preference) {
    .tooltip {
      animation: lm-tooltip-in 120ms ease-out;
    }
  }

  @keyframes lm-tooltip-in {
    from {
      opacity: 0;
      transform: translateY(2px);
    }
  }

  @media (forced-colors: active) {
    .tooltip {
      border: 1px solid CanvasText;
    }
  }
`;
