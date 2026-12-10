import { css } from 'lit';

export const flagStyles = css`
  :host {
    display: inline-flex;
    flex: none;
    inline-size: calc(var(--lm-flag-size) * 4 / 3);
    block-size: var(--lm-flag-size);
    overflow: hidden;
    border-radius: var(--lm-flag-radius, var(--lm-radius-xs, 0.1875rem));
    background: light-dark(#eef1f6, #1a202c);
    vertical-align: middle;
    color-scheme: inherit;

    --lm-flag-size: 1.25rem;
  }

  :host([size='sm']) {
    --lm-flag-size: 0.875rem;
  }

  :host([size='lg']) {
    --lm-flag-size: 1.75rem;
  }

  :host([shape='circle']) {
    inline-size: var(--lm-flag-size);
    border-radius: 50%;
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .base,
  .flag,
  .fallback {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }

  .flag {
    object-fit: cover;
    object-position: center;
  }

  .fallback {
    display: grid;
    place-items: center;
    color: var(--lm-color-text-muted, currentColor);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: calc(var(--lm-flag-size) * 0.32);
    font-weight: var(--lm-weight-semibold, 600);
    line-height: 1;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }

  @media (forced-colors: active) {
    :host {
      outline: 1px solid CanvasText;
    }

    .fallback {
      color: CanvasText;
    }
  }
`;
