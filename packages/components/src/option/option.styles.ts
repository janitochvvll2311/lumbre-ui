import { css } from 'lit';

export const optionStyles = css`
  :host {
    display: flex;
    align-items: center;
    min-block-size: var(--lm-option-min-block, 2.25rem);

    --lm-option-gap: var(--lm-space-3, 0.75rem);
    --lm-option-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    --lm-option-label-color: var(--lm-color-text, #16181d);
    --lm-option-label-size: var(--lm-text-base-size, 0.875rem);
    --lm-option-label-line: var(--lm-text-base-line, 1.25rem);
    --lm-option-description-color: var(--lm-color-text-muted, #5b6472);
    --lm-option-description-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-option-description-line: var(--lm-text-sm-line, 1.125rem);
  }

  .base {
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--lm-option-gap);
    min-inline-size: 0;
  }

  .media {
    display: none;
    flex: none;
    align-items: center;
    justify-content: center;
  }

  :host([has-media]) .media {
    display: inline-flex;
  }

  .content {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
  }

  ::slotted([slot='label']) {
    overflow: hidden;
    color: var(--lm-option-label-color);
    font-family: var(--lm-option-font-family);
    font-size: var(--lm-option-label-size);
    line-height: var(--lm-option-label-line);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  ::slotted([slot='description']) {
    overflow: hidden;
    color: var(--lm-option-description-color);
    font-family: var(--lm-option-font-family);
    font-size: var(--lm-option-description-size);
    line-height: var(--lm-option-description-line);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    ::slotted([slot='description']) {
      color: CanvasText;
    }
  }
`;
