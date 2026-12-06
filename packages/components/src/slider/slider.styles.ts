import { css } from 'lit';

export const sliderStyles = css`
  :host {
    display: block;

    --lm-slider-accent: var(--lm-color-accent, #4666e0);
    --lm-slider-track: var(--lm-color-border-strong, #c9cfda);
    --lm-slider-thumb: var(--lm-color-surface-raised, #ffffff);
    --lm-slider-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-slider-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-slider-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-slider-track-height: 0.375rem;
    --lm-slider-thumb-size: 1.125rem;
    --lm-slider-progress: 0%;
  }

  :host([size='sm']) {
    --lm-slider-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-slider-line-height: var(--lm-text-sm-line, 1.125rem);
    --lm-slider-thumb-size: 1rem;
  }

  :host([size='lg']) {
    --lm-slider-font-size: var(--lm-text-md-size, 1rem);
    --lm-slider-line-height: var(--lm-text-md-line, 1.5rem);
    --lm-slider-track-height: 0.5rem;
    --lm-slider-thumb-size: 1.375rem;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
  }

  .header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--lm-space-2, 0.5rem);
  }

  .label {
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-slider-font-family);
    font-size: var(--lm-slider-font-size);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-slider-line-height);
  }

  .required {
    margin-inline-start: 0.125rem;
    color: var(--lm-color-danger-text, #b42333);
  }

  .value {
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-slider-font-family);
    font-size: var(--lm-slider-font-size);
    font-variant-numeric: tabular-nums;
    line-height: var(--lm-slider-line-height);
  }

  .slider {
    width: 100%;
    margin: 0;
    height: max(var(--lm-slider-thumb-size), var(--lm-touch-target, 0));
    background: transparent;
    cursor: pointer;
    appearance: none;
  }

  .slider:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .slider:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 4px;
    border-radius: var(--lm-radius-full, 999px);
  }

  .slider.invalid {
    outline: 1px solid var(--lm-color-danger-text, #b42333);
    outline-offset: 2px;
    border-radius: var(--lm-radius-full, 999px);
  }

  .slider.invalid:focus-visible {
    outline: 2px solid var(--lm-color-danger-text, #b42333);
    outline-offset: 4px;
  }

  .slider::-webkit-slider-runnable-track {
    height: var(--lm-slider-track-height);
    border-radius: var(--lm-radius-full, 999px);
    background: linear-gradient(
      to right,
      var(--lm-slider-accent) 0 var(--lm-slider-progress),
      var(--lm-slider-track) var(--lm-slider-progress) 100%
    );
  }

  .slider::-webkit-slider-thumb {
    appearance: none;
    box-sizing: border-box;
    width: var(--lm-slider-thumb-size);
    height: var(--lm-slider-thumb-size);
    margin-block-start: calc((var(--lm-slider-track-height) - var(--lm-slider-thumb-size)) / 2);
    border: 2px solid var(--lm-slider-thumb);
    border-radius: 50%;
    background: var(--lm-slider-accent);
    box-shadow: var(--lm-shadow-sm, 0 1px 2px rgb(0 0 0 / 0.2));
  }

  :host(:dir(rtl)) .slider::-webkit-slider-runnable-track {
    background: linear-gradient(
      to left,
      var(--lm-slider-accent) 0 var(--lm-slider-progress),
      var(--lm-slider-track) var(--lm-slider-progress) 100%
    );
  }

  .slider::-moz-range-track {
    height: var(--lm-slider-track-height);
    border-radius: var(--lm-radius-full, 999px);
    background: var(--lm-slider-track);
  }

  .slider::-moz-range-progress {
    height: var(--lm-slider-track-height);
    border-radius: var(--lm-radius-full, 999px);
    background: var(--lm-slider-accent);
  }

  .slider::-moz-range-thumb {
    box-sizing: border-box;
    width: var(--lm-slider-thumb-size);
    height: var(--lm-slider-thumb-size);
    border: 2px solid var(--lm-slider-thumb);
    border-radius: 50%;
    background: var(--lm-slider-accent);
    box-shadow: var(--lm-shadow-sm, 0 1px 2px rgb(0 0 0 / 0.2));
  }

  .help {
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-slider-font-family);
    font-size: var(--lm-slider-font-size);
    line-height: var(--lm-slider-line-height);
  }

  .help.error {
    color: var(--lm-color-danger-text, #b42333);
  }

  .live {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  @media (forced-colors: active) {
    .slider {
      forced-color-adjust: none;
    }

    .slider::-webkit-slider-runnable-track {
      background: linear-gradient(
        to right,
        Highlight 0 var(--lm-slider-progress),
        ButtonText var(--lm-slider-progress) 100%
      );
    }

    :host(:dir(rtl)) .slider::-webkit-slider-runnable-track {
      background: linear-gradient(
        to left,
        Highlight 0 var(--lm-slider-progress),
        ButtonText var(--lm-slider-progress) 100%
      );
    }

    .slider::-webkit-slider-thumb {
      border-color: Canvas;
      background: Highlight;
    }

    .slider::-moz-range-track {
      background: ButtonText;
    }

    .slider::-moz-range-progress {
      background: Highlight;
    }

    .slider::-moz-range-thumb {
      border-color: Canvas;
      background: Highlight;
    }

    .help.error {
      color: Mark;
    }
  }
`;
