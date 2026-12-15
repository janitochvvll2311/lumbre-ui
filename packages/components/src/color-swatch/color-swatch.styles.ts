import { css } from 'lit';

export const colorSwatchStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;

    --lm-colorswatch-size: 1.75rem;
    --lm-colorswatch-radius: var(--lm-radius-sm, 0.375rem);
    --lm-colorswatch-checker-a: #d9dde6;
    --lm-colorswatch-checker-b: #ffffff;
  }

  :host([size='sm']) {
    --lm-colorswatch-size: 1.25rem;
  }

  :host([size='lg']) {
    --lm-colorswatch-size: 2.5rem;
  }

  .swatch {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--lm-colorswatch-size);
    block-size: var(--lm-colorswatch-size);
    border: 1px solid var(--lm-color-border-strong, #c9cfda);
    border-radius: var(--lm-colorswatch-radius);
    background-color: transparent;
    background-image:
      linear-gradient(var(--lm-colorswatch-color), var(--lm-colorswatch-color)),
      repeating-conic-gradient(
        var(--lm-colorswatch-checker-a) 0% 25%,
        var(--lm-colorswatch-checker-b) 0% 50%
      );
    background-size:
      100% 100%,
      8px 8px;
    background-position:
      0 0,
      0 0;
  }

  :host([selected]) .swatch {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 1px;
  }

  :host([disabled]) {
    opacity: 0.5;
  }

  .check {
    color: #ffffff;
    font-size: 0.75rem;
    font-weight: 700;
    line-height: 1;
    text-shadow:
      0 0 1px rgb(0 0 0 / 0.9),
      0 0 2px rgb(0 0 0 / 0.6);
  }

  @media (forced-colors: active) {
    .swatch {
      border-color: CanvasText;
    }

    :host([selected]) .swatch {
      outline-color: Highlight;
    }

    .check {
      color: HighlightText;
      text-shadow: none;
    }
  }
`;
