import { css } from 'lit';

export const dropdownStyles = css`
  :host {
    display: inline-block;

    --lm-dropdown-surface-bg: var(--lm-color-surface-raised, #ffffff);
    --lm-dropdown-surface-fg: var(--lm-color-text, #16181d);
    --lm-dropdown-surface-radius: var(--lm-radius-md, 0.625rem);
    --lm-dropdown-max-block: 18rem;
    --lm-dropdown-z: 50;

    --lm-floating-z: var(--lm-dropdown-z);
    --lm-floating-surface-bg: var(--lm-dropdown-surface-bg);
    --lm-floating-surface-color: var(--lm-dropdown-surface-fg);
    --lm-floating-surface-radius: var(--lm-dropdown-surface-radius);
    --lm-floating-max-block: var(--lm-dropdown-max-block);
    --lm-floating-sheet-max-block: 70dvh;
  }

  .listbox {
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: var(--lm-space-1, 0.25rem);
  }

  .sheet {
    box-sizing: border-box;
    padding-block-end: max(var(--lm-space-4, 1rem), env(safe-area-inset-bottom));
  }

  ::slotted(option) {
    box-sizing: border-box;
    display: block;
    padding: var(--lm-space-2, 0.5rem) var(--lm-space-3, 0.75rem);
    border-radius: var(--lm-radius-sm, 0.375rem);
    cursor: pointer;
    outline: none;
  }

  ::slotted(lm-option) {
    box-sizing: border-box;
    padding-inline: var(--lm-space-3, 0.75rem);
    border-radius: var(--lm-radius-sm, 0.375rem);
    cursor: pointer;
    outline: none;
  }

  ::slotted(lm-option[data-active]),
  ::slotted(option[data-active]) {
    background: var(--lm-color-surface-sunken, #f1f3f7);
  }

  ::slotted(lm-option[aria-selected='true']),
  ::slotted(option[aria-selected='true']) {
    background: var(--lm-color-accent-soft, #e8edff);
    color: var(--lm-color-accent-text, #2a3f9e);
    --lm-option-label-color: var(--lm-color-accent-text, #2a3f9e);
  }

  ::slotted(lm-option[aria-disabled='true']),
  ::slotted(option[aria-disabled='true']) {
    cursor: not-allowed;
    opacity: 0.55;
  }

  ::slotted(lm-option:focus-visible),
  ::slotted(option:focus-visible) {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  @media (forced-colors: active) {
    ::slotted(lm-option[data-active]),
    ::slotted(lm-option[aria-selected='true']) {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
`;
