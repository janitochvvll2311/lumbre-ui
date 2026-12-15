import { css } from 'lit';

export const mediaPlayerStyles = css`
  :host {
    display: block;
    container-type: inline-size;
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
    position: relative;
    overflow: hidden;
    border: 1px solid var(--lm-media-border, #dfe3ea);
    border-radius: var(--lm-media-radius, var(--lm-radius-md, 0.5rem));
    background: var(--lm-media-bg, #0f1115);
    color: var(--lm-media-fg, #fff);
  }

  :host([kind='audio']) .base {
    grid-template-columns: 1fr;
  }

  .stage {
    position: relative;
    display: grid;
    min-inline-size: 0;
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
    display: grid;
    gap: var(--lm-space-2, 0.5rem);
    padding: var(--lm-space-2, 0.5rem);
    background: var(--lm-media-controls-bg, var(--lm-color-surface-raised, #fff));
    color: var(--lm-media-controls-fg, var(--lm-color-text, #16181d));
    border-block-start: 1px solid var(--lm-media-border, #dfe3ea);
  }

  .transport {
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    min-inline-size: 0;
  }

  .extras {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
  }

  .control {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-inline-size: 2.75rem;
    min-block-size: 2.75rem;
    touch-action: manipulation;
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
    flex: none;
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
    flex: 1 1 7rem;
    max-inline-size: 10rem;
    min-block-size: 2.75rem;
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

  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: auto;
    inline-size: 3.5rem;
    block-size: 3.5rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: rgb(0 0 0 / 0.55);
    color: #fff;
    cursor: pointer;
    touch-action: manipulation;
  }

  .overlay svg {
    inline-size: 1.75rem;
    block-size: 1.75rem;
    margin-inline-start: 0.2rem;
    fill: currentColor;
  }

  .overlay:focus-visible {
    outline: 2px solid var(--lm-media-accent, #4666e0);
    outline-offset: 2px;
  }

  .loading {
    position: absolute;
    inset-block-end: var(--lm-space-2, 0.5rem);
    inset-inline-start: var(--lm-space-2, 0.5rem);
    margin: 0;
    padding: var(--lm-space-1, 0.25rem) var(--lm-space-2, 0.5rem);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: rgb(0 0 0 / 0.65);
    color: #fff;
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

  @container (max-width: 30rem) {
    .transport {
      flex-wrap: wrap;
    }

    .progress {
      order: 5;
      flex-basis: 100%;
    }

    .volume {
      display: none;
    }

    .time {
      min-inline-size: 0;
      flex: 1;
    }

    .extras select {
      max-inline-size: none;
    }
  }

  @media (forced-colors: active) {
    .base,
    .control,
    select,
    .overlay {
      border-color: CanvasText;
    }

    .overlay {
      background: ButtonFace;
      color: ButtonText;
    }

    .control:focus-visible,
    select:focus-visible,
    input:focus-visible {
      outline-color: Highlight;
    }
  }
`;
