import { css } from 'lit';

export const drawerStyles = css`
  :host {
    --lm-drawer-size: 24rem;
    --lm-drawer-radius: var(--lm-radius-lg, 0.875rem);
    --lm-drawer-max-block: 85dvh;
    --lm-modal-max-inline: none;
    --lm-modal-max-block: none;
    --lm-modal-radius: 0;
  }

  :host([size='sm']) {
    --lm-drawer-size: 18rem;
  }

  :host([size='lg']) {
    --lm-drawer-size: 32rem;
  }

  .dialog {
    inset-block: 0;
    margin: 0;
    inline-size: min(var(--lm-drawer-size), 92vw);
    block-size: 100dvh;
    max-block-size: none;
    border-block: 0;
    border-radius: 0;
  }

  :host([placement='end']) .dialog {
    inset-inline-start: auto;
    inset-inline-end: 0;
    border-inline-end: 0;
  }

  :host([placement='start']) .dialog {
    inset-inline-start: 0;
    inset-inline-end: auto;
    border-inline-start: 0;
  }

  :host([placement='top']) .dialog,
  :host([placement='bottom']) .dialog {
    inset-inline: 0;
    inline-size: 100%;
    max-inline-size: none;
    block-size: auto;
    max-block-size: var(--lm-drawer-max-block, 85dvh);
    border-inline: 0;
  }

  :host([placement='top']) .dialog {
    inset-block-start: 0;
    inset-block-end: auto;
    border-block-start: 0;
    border-end-start-radius: var(--lm-drawer-radius);
    border-end-end-radius: var(--lm-drawer-radius);
  }

  :host([placement='bottom']) .dialog {
    inset-block-start: auto;
    inset-block-end: 0;
    border-block-end: 0;
    border-start-start-radius: var(--lm-drawer-radius);
    border-start-end-radius: var(--lm-drawer-radius);
  }

  @media (prefers-reduced-motion: no-preference) {
    .dialog[open] {
      animation: lm-drawer-in 180ms ease-out;
    }

    :host([placement='end']) .dialog[open] {
      animation-name: lm-drawer-in-end;
    }

    :host([placement='start']) .dialog[open] {
      animation-name: lm-drawer-in-start;
    }

    :host([placement='top']) .dialog[open] {
      animation-name: lm-drawer-in-top;
    }

    :host([placement='bottom']) .dialog[open] {
      animation-name: lm-drawer-in-bottom;
    }
  }

  @keyframes lm-drawer-in-end {
    from {
      transform: translateX(100%);
    }
  }

  @keyframes lm-drawer-in-start {
    from {
      transform: translateX(-100%);
    }
  }

  @keyframes lm-drawer-in-top {
    from {
      transform: translateY(-100%);
    }
  }

  @keyframes lm-drawer-in-bottom {
    from {
      transform: translateY(100%);
    }
  }
`;
