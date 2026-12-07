import { css } from 'lit';

export const toastRegionStyles = css`
  :host {
    position: fixed;
    z-index: 200;
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: min(24rem, calc(100vw - 2rem));
    padding: max(var(--lm-space-3, 0.75rem), env(safe-area-inset-top, 0px))
      max(var(--lm-space-3, 0.75rem), env(safe-area-inset-right, 0px))
      max(var(--lm-space-3, 0.75rem), env(safe-area-inset-bottom, 0px))
      max(var(--lm-space-3, 0.75rem), env(safe-area-inset-left, 0px));
    pointer-events: none;
  }

  :host([position^='top']) {
    inset-block-start: 0;
  }

  :host([position^='bottom']) {
    inset-block-end: 0;
  }

  :host([position$='start']) {
    inset-inline-start: 0;
    align-items: flex-start;
  }

  :host([position$='end']) {
    inset-inline-end: 0;
    align-items: flex-end;
  }

  :host([position$='center']) {
    inset-inline: 0;
    margin-inline: auto;
    align-items: center;
  }

  .region {
    display: flex;
    flex-direction: column;
    gap: inherit;
    inline-size: 100%;
    pointer-events: none;
  }
`;
