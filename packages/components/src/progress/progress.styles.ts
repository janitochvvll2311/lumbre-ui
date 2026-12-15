import { css } from 'lit';

export const progressStyles = css`
  :host {
    display: block;
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .row {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
  }

  .base {
    position: relative;
    flex: 1;
    overflow: hidden;
    border-radius: var(--lm-radius-full, 999px);
    background: var(--lm-progress-track, var(--lm-color-surface-sunken, #eceff4));
  }

  :host([type='linear']) .base {
    block-size: var(--lm-progress-height, 0.5rem);
  }

  .bar {
    block-size: 100%;
    border-radius: inherit;
    background: var(--lm-progress-accent, var(--lm-color-accent, #4666e0));
    transition: inline-size var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
  }

  :host([tone='success']) {
    --lm-progress-accent: var(--lm-color-success, #1f8a5b);
  }

  :host([tone='warning']) {
    --lm-progress-accent: var(--lm-color-warning, #b7791f);
  }

  :host([tone='danger']) {
    --lm-progress-accent: var(--lm-color-danger, #c73737);
  }

  :host([indeterminate]) .bar {
    inline-size: 35% !important;
    animation: lm-progress-indeterminate 1.2s var(--lm-easing, ease) infinite;
  }

  .value {
    flex: none;
    color: var(--lm-color-text-muted, #5b6472);
    font-variant-numeric: tabular-nums;
  }

  svg {
    display: block;
    inline-size: var(--lm-progress-size, 3rem);
    block-size: var(--lm-progress-size, 3rem);
    transform: rotate(-90deg);
  }

  .track,
  .indicator {
    fill: none;
    stroke-width: 3;
  }

  .track {
    stroke: var(--lm-progress-track, var(--lm-color-surface-sunken, #eceff4));
  }

  .indicator {
    stroke: var(--lm-progress-accent, var(--lm-color-accent, #4666e0));
    stroke-linecap: round;
    transition: stroke-dasharray var(--lm-duration-fast, 120ms) var(--lm-easing, ease);
  }

  :host([indeterminate]) .indicator {
    stroke-dasharray: 25 100;
    animation: lm-progress-spin 1.2s linear infinite;
    transform-origin: center;
  }

  @keyframes lm-progress-indeterminate {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(320%);
    }
  }

  @keyframes lm-progress-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bar,
    .indicator {
      transition: none;
    }

    :host([indeterminate]) .bar,
    :host([indeterminate]) .indicator {
      animation: none;
    }
  }

  @media (forced-colors: active) {
    .base {
      border: 1px solid CanvasText;
    }

    .bar {
      background: Highlight;
    }

    .track {
      stroke: CanvasText;
    }

    .indicator {
      stroke: Highlight;
    }
  }
`;
