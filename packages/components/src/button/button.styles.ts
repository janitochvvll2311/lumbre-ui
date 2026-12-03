import { css } from 'lit';

export const buttonStyles = css`
  :host {
    display: inline-block;
    vertical-align: middle;

    --lm-button-height: var(--lm-control-height-md, 2.5rem);
    --lm-button-padding-inline: var(--lm-space-4, 1rem);
    --lm-button-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-button-font-size: var(--lm-text-base-size, 0.875rem);
    --lm-button-line-height: var(--lm-text-base-line, 1.25rem);
    --lm-button-gap: var(--lm-space-2, 0.5rem);
    --lm-button-radius: var(--lm-radius-md, 0.625rem);
    --lm-button-duration: var(--lm-duration-fast, 120ms);
    --lm-button-easing: var(--lm-easing, cubic-bezier(0.2, 0, 0, 1));

    --lm-button-tone: var(--lm-color-accent, #4666e0);
    --lm-button-bg: var(--lm-color-accent, #4666e0);
    --lm-button-fg: var(--lm-color-on-accent, #ffffff);
    --lm-button-border: transparent;
    --lm-button-bg-hover: color-mix(in srgb, var(--lm-button-bg) 88%, var(--lm-color-text, #16181d));
    --lm-button-bg-active: color-mix(in srgb, var(--lm-button-bg) 78%, var(--lm-color-text, #16181d));
  }

  :host([tone='neutral']) {
    --lm-button-tone: var(--lm-color-text, #16181d);
    --lm-button-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-button-fg: var(--lm-color-text, #16181d);
    --lm-button-border: var(--lm-color-text-muted, #5b6472);
  }

  :host([tone='success']) {
    --lm-button-tone: light-dark(
      var(--lm-color-success-text, #0e7a57),
      var(--lm-color-success, #52d1a4)
    );
    --lm-button-bg: light-dark(
      var(--lm-color-success-text, #0e7a57),
      var(--lm-color-success, #52d1a4)
    );
    --lm-button-fg: light-dark(#ffffff, #0b0d12);
  }

  :host([tone='warning']) {
    --lm-button-tone: light-dark(
      var(--lm-color-warning-text, #8a5a00),
      var(--lm-color-warning, #f3c969)
    );
    --lm-button-bg: light-dark(
      var(--lm-color-warning-text, #8a5a00),
      var(--lm-color-warning, #f3c969)
    );
    --lm-button-fg: light-dark(#ffffff, #0b0d12);
  }

  :host([tone='danger']) {
    --lm-button-tone: light-dark(
      var(--lm-color-danger-text, #b42333),
      var(--lm-color-danger, #ff7d8a)
    );
    --lm-button-bg: light-dark(
      var(--lm-color-danger-text, #b42333),
      var(--lm-color-danger, #ff7d8a)
    );
    --lm-button-fg: light-dark(#ffffff, #0b0d12);
  }

  :host([variant='outline']) {
    --lm-button-bg: transparent;
    --lm-button-fg: var(--lm-button-tone);
    --lm-button-border: var(--lm-button-tone);
    --lm-button-bg-hover: color-mix(in srgb, var(--lm-button-tone) 10%, transparent);
    --lm-button-bg-active: color-mix(in srgb, var(--lm-button-tone) 16%, transparent);
  }

  :host([variant='ghost']) {
    --lm-button-bg: transparent;
    --lm-button-fg: var(--lm-button-tone);
    --lm-button-border: transparent;
    --lm-button-bg-hover: color-mix(in srgb, var(--lm-button-tone) 10%, transparent);
    --lm-button-bg-active: color-mix(in srgb, var(--lm-button-tone) 16%, transparent);
  }

  :host([variant='plain']) {
    --lm-button-padding-inline: 0;
    --lm-button-bg: transparent;
    --lm-button-fg: var(--lm-button-tone);
    --lm-button-border: transparent;
    --lm-button-bg-hover: transparent;
    --lm-button-bg-active: transparent;
  }

  :host([size='sm']) {
    --lm-button-height: var(--lm-control-height-sm, 2rem);
    --lm-button-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-button-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-button-line-height: var(--lm-text-sm-line, 1.125rem);
    --lm-button-gap: var(--lm-space-1, 0.25rem);
  }

  :host([size='lg']) {
    --lm-button-height: var(--lm-control-height-lg, 3rem);
    --lm-button-padding-inline: var(--lm-space-6, 1.5rem);
    --lm-button-font-size: var(--lm-text-md-size, 1rem);
    --lm-button-line-height: var(--lm-text-md-line, 1.5rem);
  }

  .base {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--lm-button-gap);
    width: 100%;
    min-width: 0;
    min-inline-size: var(--lm-touch-target, 0);
    height: var(--lm-button-height);
    padding-inline: var(--lm-button-padding-inline);
    border: 1px solid var(--lm-button-border);
    border-radius: var(--lm-button-radius);
    background: var(--lm-button-bg);
    color: var(--lm-button-fg);
    font-family: var(--lm-button-font-family);
    font-size: var(--lm-button-font-size);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-button-line-height);
    white-space: nowrap;
    text-decoration: none;
    cursor: pointer;
    appearance: none;
    user-select: none;
    transition:
      background-color var(--lm-button-duration) var(--lm-button-easing),
      border-color var(--lm-button-duration) var(--lm-button-easing),
      color var(--lm-button-duration) var(--lm-button-easing);
  }

  .base:hover:not(:disabled) {
    background: var(--lm-button-bg-hover);
  }

  .base:active:not(:disabled) {
    background: var(--lm-button-bg-active);
  }

  .base:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }

  .base:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }

  .label {
    display: inline-flex;
    align-items: center;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .icon-start,
  .icon-end {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
  }

  .spinner {
    box-sizing: border-box;
    flex: none;
    width: 1em;
    height: 1em;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: lm-spin 0.8s linear infinite;
  }

  @keyframes lm-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .base {
      transition: none;
    }

    .spinner {
      animation-duration: 1.6s;
    }
  }

  @media (forced-colors: active) {
    .base {
      border: 1px solid ButtonText;
    }

    .base:focus-visible {
      outline: 2px solid Highlight;
    }
  }
`;
