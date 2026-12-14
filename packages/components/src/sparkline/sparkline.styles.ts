import { css } from 'lit';

export const sparklineStyles = css`
  :host {
    display: inline-block;
    inline-size: var(--lm-sparkline-width, 6rem);
    block-size: var(--lm-sparkline-height, 2rem);
    vertical-align: middle;
    line-height: 0;
    color: var(--lm-sparkline-color, var(--lm-color-chart-1, #3b56c4));
  }

  .base {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
  }

  .mark {
    vector-effect: non-scaling-stroke;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  .line,
  .area {
    stroke: currentColor;
    stroke-width: var(--lm-sparkline-stroke, 1.5);
  }

  .line {
    fill: none;
  }

  .area {
    fill: var(--lm-sparkline-fill, currentColor);
    fill-opacity: 0.18;
  }

  .bar,
  .dot {
    fill: currentColor;
    stroke: none;
  }

  .message {
    margin: 0;
    overflow: hidden;
    color: var(--lm-color-text-muted, #6b7486);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-xs-size, 0.75rem);
    line-height: var(--lm-text-xs-line, 1rem);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    .mark {
      forced-color-adjust: none;
      stroke: CanvasText;
      fill: CanvasText;
    }

    .line {
      fill: none;
    }
  }
`;
