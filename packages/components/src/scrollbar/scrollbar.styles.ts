import { css } from 'lit';

export const scrollbarStyles = css`
  :host {
    display: block;
    min-block-size: 0;

    --lm-scrollbar-size: 0.625rem;
    --lm-scrollbar-track: var(--lm-color-surface-sunken, #eceff4);
    --lm-scrollbar-thumb: var(--lm-color-border-strong, #c9cfda);
    --lm-scrollbar-thumb-hover: var(--lm-color-text-muted, #5b6472);
    --lm-scrollbar-radius: var(--lm-radius-full, 999px);
    --lm-scrollbar-width: thin;
    --lm-scrollbar-gutter: auto;
    --lm-scrollbar-overscroll: auto;
  }

  .viewport {
    box-sizing: border-box;
    block-size: inherit;
    inline-size: inherit;
    max-block-size: inherit;
    max-inline-size: inherit;
    overflow: auto;
    overscroll-behavior: var(--lm-scrollbar-overscroll, auto);
    scrollbar-gutter: var(--lm-scrollbar-gutter, auto);
  }

  /* Firefox uses native scrollbar styling; Chromium keeps the custom pseudo-elements. */
  @supports (-moz-appearance: none) {
    .viewport {
      scrollbar-width: var(--lm-scrollbar-width, thin);
      scrollbar-color: var(--lm-scrollbar-thumb) var(--lm-scrollbar-track);
    }
  }

  .viewport:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
    border-radius: var(--lm-radius-sm, 0.375rem);
  }

  .viewport::-webkit-scrollbar {
    width: var(--lm-scrollbar-size);
    height: var(--lm-scrollbar-size);
  }

  .viewport::-webkit-scrollbar-track {
    border-radius: var(--lm-scrollbar-radius);
    background: var(--lm-scrollbar-track);
  }

  .viewport::-webkit-scrollbar-thumb {
    border: 2px solid transparent;
    border-radius: var(--lm-scrollbar-radius);
    background: var(--lm-scrollbar-thumb);
    background-clip: content-box;
  }

  .viewport::-webkit-scrollbar-thumb:hover {
    background: var(--lm-scrollbar-thumb-hover);
    background-clip: content-box;
  }

  .viewport::-webkit-scrollbar-corner {
    background: transparent;
  }

  @media (forced-colors: active) {
    .viewport {
      scrollbar-color: auto;
    }

    .viewport::-webkit-scrollbar-thumb {
      background: ButtonText;
      background-clip: border-box;
    }
  }
`;
