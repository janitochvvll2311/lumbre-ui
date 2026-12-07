import { css } from 'lit';

export const menuStyles = css`
  :host {
    display: contents;

    --lm-menu-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-menu-color: var(--lm-color-text, #16181d);
    --lm-menu-radius: var(--lm-radius-md, 0.625rem);
    --lm-menu-min-inline: 12rem;
    --lm-menu-max-block: 20rem;
  }

  .menu {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    min-inline-size: var(--lm-menu-min-inline);
    max-block-size: var(--lm-menu-max-block);
    padding: var(--lm-space-1, 0.25rem);
    overflow: auto;
    border: 1px solid var(--lm-color-border, #dfe3ea);
    border-radius: var(--lm-menu-radius);
    background: var(--lm-menu-bg);
    color: var(--lm-menu-color);
    box-shadow: var(--lm-shadow-md, 0 8px 24px rgb(16 24 40 / 0.08));
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-base-size, 0.875rem);
  }

  .sheet {
    box-sizing: border-box;
    padding: var(--lm-space-3, 0.75rem);
  }

  @media (forced-colors: active) {
    .menu {
      border-color: CanvasText;
    }
  }
`;

export const menuItemStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
  }

  .link {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: 100%;
    padding: var(--lm-menu-item-padding, var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem));
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: var(--lm-menu-item-color, var(--lm-color-text, #16181d));
    font: inherit;
    text-align: start;
    text-decoration: none;
    cursor: pointer;
  }

  .link:hover:not([aria-disabled='true']),
  .link:focus-visible {
    background: var(--lm-menu-item-hover-bg, var(--lm-color-surface-sunken, #eceff4));
  }

  .link:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  .link[aria-disabled='true'] {
    color: var(--lm-menu-item-disabled-color, var(--lm-color-text-muted, #5b6472));
    opacity: 0.6;
    cursor: default;
  }

  .content {
    flex: 1;
    min-inline-size: 0;
    overflow-wrap: anywhere;
  }

  .indicator {
    flex: none;
    color: var(--lm-color-text-muted, #5b6472);
  }

  @media (forced-colors: active) {
    .link:focus-visible {
      outline-color: Highlight;
    }
  }
`;
