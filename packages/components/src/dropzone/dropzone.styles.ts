import { css } from 'lit';

export const dropzoneStyles = css`
  :host {
    display: block;
    color-scheme: inherit;

    --lm-dropzone-padding: var(--lm-space-6, 1.5rem);
    --lm-dropzone-radius: var(--lm-radius-md, 0.625rem);
    --lm-dropzone-border: var(--lm-color-border-strong, #c9cfda);
    --lm-dropzone-bg: light-dark(#ffffff, #141821);
    --lm-dropzone-active-bg: light-dark(#e7ecff, #223056);
    --lm-dropzone-active-border: var(--lm-color-accent, #4666e0);
    --lm-dropzone-fg: light-dark(#16181d, #e8ebf2);
    --lm-dropzone-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-dropzone-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-dropzone-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-dropzone-duration: var(--lm-duration-fast, 120ms);
    --lm-dropzone-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .base {
    display: flex;
    align-items: center;
    justify-content: center;
    min-block-size: 8rem;
    padding: var(--lm-dropzone-padding);
    border: 2px dashed var(--lm-dropzone-border);
    border-radius: var(--lm-dropzone-radius);
    background-color: var(--lm-dropzone-bg);
    color: var(--lm-dropzone-fg);
    font-family: var(--lm-dropzone-font-family);
    font-size: var(--lm-dropzone-font-size);
    line-height: var(--lm-dropzone-line-height);
    text-align: center;
    transition:
      border-color var(--lm-dropzone-duration) var(--lm-dropzone-easing),
      background-color var(--lm-dropzone-duration) var(--lm-dropzone-easing);
  }

  :host([data-drop-active]) .base {
    border-color: var(--lm-dropzone-active-border);
    background: var(--lm-dropzone-active-bg);
  }

  :host([disabled]) {
    opacity: 0.55;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .base {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .base {
      border-color: ButtonText;
    }

    :host([data-drop-active]) .base {
      border-color: Highlight;
    }
  }
`;
