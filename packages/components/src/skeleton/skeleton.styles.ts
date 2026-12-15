import { css } from 'lit';

export const skeletonStyles = css`
  :host {
    display: block;
    min-inline-size: 0;
  }

  .lines {
    display: flex;
    flex-direction: column;
    gap: var(--lm-skeleton-gap, var(--lm-space-2, 0.5rem));
  }

  :host([direction='row']) .lines {
    flex-direction: row;
  }

  .skeleton {
    display: block;
    flex: none;
    inline-size: var(--lm-skeleton-width, 100%);
    block-size: var(--lm-skeleton-height, 0.875rem);
    border-radius: var(--lm-skeleton-radius, var(--lm-radius-sm, 0.375rem));
    background: var(--lm-color-surface-sunken, #eceff4);
    overflow: hidden;
  }

  :host([variant='text']) .skeleton {
    block-size: var(--lm-skeleton-height, 0.875rem);
  }

  :host([variant='rect']) .skeleton {
    block-size: var(--lm-skeleton-height, 6rem);
    border-radius: var(--lm-skeleton-radius, var(--lm-radius-md, 0.625rem));
  }

  :host([variant='circle']) .skeleton {
    inline-size: var(--lm-skeleton-width, 2.5rem);
    block-size: var(--lm-skeleton-height, 2.5rem);
    border-radius: var(--lm-skeleton-radius, 50%);
  }

  .skeleton {
    aspect-ratio: var(--lm-skeleton-aspect, auto);
  }

  .skeleton[data-animation='shimmer']::after {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      color-mix(in srgb, var(--lm-color-surface-raised, #ffffff) 55%, transparent),
      transparent
    );
    content: '';
    animation: lm-skeleton-shimmer var(--lm-skeleton-duration, 1.2s) infinite;
  }

  .skeleton[data-animation='pulse'] {
    animation: lm-skeleton-pulse var(--lm-skeleton-duration, 1.2s) infinite;
  }

  @keyframes lm-skeleton-shimmer {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(100%);
    }
  }

  @keyframes lm-skeleton-pulse {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.45;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .skeleton[data-animation] {
      animation: none;
    }

    .skeleton[data-animation='shimmer']::after {
      animation: none;
    }
  }

  @media (forced-colors: active) {
    .skeleton {
      border: 1px solid CanvasText;
      background: Canvas;
    }

    .skeleton[data-animation='shimmer']::after {
      display: none;
    }
  }
`;
