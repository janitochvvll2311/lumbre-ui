import { css } from 'lit';

export const mediaPlayerStyles = css`
  :host {
    display: block;
    color: var(--lm-media-fg, var(--lm-color-text, #16181d));
    font-family: var(--lm-media-font, var(--lm-font-sans, system-ui, sans-serif));
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
    --lm-media-bg: var(--lm-color-surface-sunken, #0f1115);
    --lm-media-accent: var(--lm-color-accent, #4666e0);
    --lm-media-border: var(--lm-color-border, #dfe3ea);
  }

  .base {
    display: grid;
    gap: var(--lm-space-2, 0.5rem);
    overflow: hidden;
    border: 1px solid var(--lm-media-border, #dfe3ea);
    border-radius: var(--lm-media-radius, var(--lm-radius-md, 0.5rem));
    background: var(--lm-media-bg, #0f1115);
    color: var(--lm-media-fg, #fff);
  }

  :host([kind='audio']) .base {
    grid-template-columns: 1fr;
  }

  .video {
    display: block;
    inline-size: 100%;
    max-block-size: var(--lm-media-max-block, 70vh);
    background: #000;
  }

  audio.media {
    display: block;
    inline-size: 100%;
    margin-block: var(--lm-space-3, 0.75rem) 0;
    color-scheme: dark;
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    padding: var(--lm-space-2, 0.5rem);
    background: var(--lm-media-controls-bg, var(--lm-color-surface-raised, #fff));
    color: var(--lm-media-controls-fg, var(--lm-color-text, #16181d));
    border-block-start: 1px solid var(--lm-media-border, #dfe3ea);
  }

  .control {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: 2rem;
    min-block-size: 2rem;
    padding: 0 var(--lm-space-2, 0.5rem);
    border: 1px solid transparent;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .control:hover {
    background: var(--lm-color-surface-sunken, #eceff4);
  }

  .control:focus-visible,
  select:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--lm-media-accent, #4666e0);
    outline-offset: 1px;
  }

  .control svg {
    inline-size: 1rem;
    block-size: 1rem;
    fill: currentColor;
  }

  .time {
    min-inline-size: 5.5rem;
    color: var(--lm-color-text-muted, #5b6472);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .progress {
    flex: 1 1 8rem;
    min-inline-size: 4rem;
    accent-color: var(--lm-media-accent, #4666e0);
  }

  .volume {
    inline-size: 4.5rem;
    accent-color: var(--lm-media-accent, #4666e0);
  }

  select {
    max-inline-size: 10rem;
    min-block-size: 2rem;
    border: 1px solid var(--lm-media-border, #dfe3ea);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-raised, #fff);
    color: inherit;
    font: inherit;
  }

  .chapter {
    flex: 1 1 100%;
    margin: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  .message {
    padding: var(--lm-space-2, 0.5rem);
    margin: 0;
    color: var(--lm-color-danger-text, #b42318);
    font-size: var(--lm-text-xs-size, 0.75rem);
  }

  :host([loading]) .base {
    opacity: 0.75;
  }

  @media (forced-colors: active) {
    .base,
    .control,
    select {
      border-color: CanvasText;
    }

    .control:focus-visible,
    select:focus-visible,
    input:focus-visible {
      outline-color: Highlight;
    }
  }
`;
