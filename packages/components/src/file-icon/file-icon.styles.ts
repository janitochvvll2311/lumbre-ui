import { css } from 'lit';

export const fileIconStyles = css`
  :host {
    display: inline-flex;
    flex: none;
    inline-size: var(--lm-file-icon-size);
    block-size: var(--lm-file-icon-size);
    vertical-align: middle;
    color-scheme: inherit;
    container-type: size;

    --lm-file-icon-size: 2.5rem;
    --lm-file-icon-color: currentColor;
    --lm-file-icon-badge-bg: light-dark(#ffffff, #0f131b);
    --lm-file-icon-badge-fg: light-dark(#16181d, #e8ebf2);
    --lm-file-icon-badge-radius: var(--lm-radius-sm, 0.375rem);
    --lm-file-icon-badge-font-size: 20cqh;
  }

  :host([size='sm']) {
    --lm-file-icon-size: 1.75rem;
    --lm-file-icon-badge-font-size: 21.43cqh;
  }

  :host([size='lg']) {
    --lm-file-icon-size: 3.5rem;
    --lm-file-icon-badge-font-size: 17.86cqh;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .base {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 100%;
    block-size: 100%;
    color: var(--lm-file-icon-color);
  }

  .icon,
  .icon svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }

  .icon svg {
    stroke-width: 1.75;
  }

  .extension {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    padding: 0.05em 0.3em;
    overflow: visible;
    border-radius: var(--lm-file-icon-badge-radius);
    background: var(--lm-file-icon-badge-bg);
    color: var(--lm-file-icon-badge-fg);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-file-icon-badge-font-size);
    font-weight: var(--lm-weight-semibold, 600);
    line-height: 1.2;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    white-space: nowrap;
    transform: translate(18%, 18%);
  }

  :host(:dir(rtl)) .extension {
    transform: translate(-18%, 18%);
  }

  @media (forced-colors: active) {
    .icon {
      color: CanvasText;
    }

    .extension {
      border: 1px solid CanvasText;
      background: Canvas;
      color: CanvasText;
    }
  }
`;
