import { css } from 'lit';

export const toastStyles = css`
  :host {
    display: block;
    pointer-events: auto;

    --lm-toast-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-toast-color: var(--lm-color-text, #16181d);
    --lm-toast-border: var(--lm-color-border, #dfe3ea);
    --lm-toast-tone: var(--lm-color-border-strong, #c9cfda);
    --lm-toast-padding: var(--lm-space-3, 0.75rem);
    --lm-toast-radius: var(--lm-radius-md, 0.625rem);
    --lm-toast-gap: var(--lm-space-2, 0.5rem);
  }

  :host([tone='success']) {
    --lm-toast-tone: var(--lm-color-success, #1f9d74);
  }

  :host([tone='warning']) {
    --lm-toast-tone: var(--lm-color-warning, #a86b00);
  }

  :host([tone='danger']) {
    --lm-toast-tone: var(--lm-color-danger, #c92a3a);
  }

  .base {
    box-sizing: border-box;
    display: flex;
    align-items: flex-start;
    gap: var(--lm-toast-gap);
    padding: var(--lm-toast-padding);
    border: 1px solid var(--lm-toast-border);
    border-inline-start: 4px solid var(--lm-toast-tone);
    border-radius: var(--lm-toast-radius);
    background: var(--lm-toast-bg);
    color: var(--lm-toast-color);
    box-shadow: var(--lm-shadow-md, 0 8px 24px rgb(16 24 40 / 0.08));
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
    line-height: var(--lm-text-base-line, 1.25rem);
  }

  .indicator {
    flex: none;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    margin-block-start: 0.375rem;
    border-radius: 50%;
    background: var(--lm-toast-tone);
  }

  .content {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  .content ::slotted(a) {
    color: var(--lm-toast-link-color, var(--lm-color-accent-text, #2a3f9e));
    text-decoration: underline;
  }

  .action,
  .close {
    box-sizing: border-box;
    border: 0;
    background: transparent;
    cursor: pointer;
    font: inherit;
  }

  .action {
    display: inline-flex;
    align-items: center;
    min-inline-size: var(--lm-touch-target, 2.75rem);
    min-block-size: var(--lm-touch-target, 2.75rem);
    padding: 0;
    color: var(--lm-color-accent-text, #2a3f9e);
    font-weight: var(--lm-weight-medium, 500);
    text-decoration: underline;
  }

  .action:focus-visible,
  .close:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
    border-radius: var(--lm-radius-sm, 0.375rem);
  }

  .close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: var(--lm-touch-target, 2.75rem);
    min-block-size: var(--lm-touch-target, 2.75rem);
    padding: 0;
    color: var(--lm-color-text-muted, #5b6472);
    font-size: 1.125rem;
    line-height: 1;
  }

  .close:hover {
    color: var(--lm-toast-color);
  }

  @media (prefers-reduced-motion: no-preference) {
    .base {
      animation: lm-toast-in 160ms ease-out;
    }
  }

  @keyframes lm-toast-in {
    from {
      opacity: 0;
      transform: translateY(0.5rem);
    }
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
    }

    .indicator {
      background: CanvasText;
    }

    .content ::slotted(a) {
      color: LinkText;
    }

    .action,
    .close {
      color: CanvasText;
    }

    .action:focus-visible,
    .close:focus-visible {
      outline-color: Highlight;
    }
  }
`;
