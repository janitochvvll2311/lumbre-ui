import { css } from 'lit';
import { itemRowStyles } from '../item/item.styles.js';

export const optionStyles = css`
  ${itemRowStyles}

  :host {
    --lm-item-min-block: var(--lm-option-min-block, 2.25rem);
    --lm-item-gap: var(--lm-option-gap, var(--lm-space-3, 0.75rem));
    --lm-item-label-color: var(--lm-option-label-color, var(--lm-color-text, #16181d));
    --lm-item-description-color: var(
      --lm-option-description-color,
      var(--lm-color-text-muted, #5b6472)
    );
    --lm-item-description-size: var(--lm-option-description-size, 0.8125rem);
  }
`;
