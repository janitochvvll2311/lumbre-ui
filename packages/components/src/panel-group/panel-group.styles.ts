import { css } from 'lit';

export const panelGroupStyles = css`
  :host {
    display: flex;
    position: relative;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
    color: var(--lm-color-text, #16181d);
  }

  .base {
    display: flex;
    flex: 1;
    min-inline-size: 0;
    min-block-size: 0;
    overflow: hidden;
  }

  :host([orientation='vertical']) .base {
    flex-direction: column;
  }

  ::slotted(lm-panel-zone),
  ::slotted(lm-panel-group) {
    min-inline-size: 0;
    min-block-size: 0;
  }

  .resize-handle {
    display: none;
    position: absolute;
    z-index: 3;
    touch-action: none;
  }

  :host([resize-handle='horizontal']) .resize-handle {
    display: block;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: 0.5rem;
    cursor: col-resize;
  }

  :host([resize-handle='vertical']) .resize-handle {
    display: block;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 0.5rem;
    cursor: row-resize;
  }

  .resize-handle::after {
    position: absolute;
    background: var(--lm-panel-zone-border, var(--lm-color-border, #dfe3ea));
    content: '';
  }

  :host([resize-handle='horizontal']) .resize-handle::after {
    inset-block: 0;
    inset-inline-start: calc(50% - 0.5px);
    inline-size: 1px;
  }

  :host([resize-handle='vertical']) .resize-handle::after {
    inset-inline: 0;
    inset-block-start: calc(50% - 0.5px);
    block-size: 1px;
  }

  .resize-handle:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: -2px;
  }

  @media (forced-colors: active) {
    .resize-handle::after {
      background: CanvasText;
    }
  }
`;
