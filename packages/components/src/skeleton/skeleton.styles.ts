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

  .skeleton {
    display: block;
    inline-size: var(--lm-skeleton-width, 100%);
    block-size: var(--lm-skeleton-height, 0.875rem);
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: var(--lm-color-surface-sunken, #eceff4);
    overflow: hidden;
  }

  :host([variant='text']) .skeleton {
    block-size: var(--lm-skeleton-height, 0.875rem);
  }

  :host([variant='rect']) .skeleton {
    block-size: var(--lm-skeleton-height, 6rem);
    border-radius: var(--lm-radius-md, 0.625rem);
  }

  :host([variant='circle']) .skeleton {
    inline-size: var(--lm-skeleton-width, 2.5rem);
    block-size: var(--lm-skeleton-height, 2.5rem);
    border-radius: 50%;
  }

  :host([animated]) .skeleton::after {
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

  @keyframes lm-skeleton-shimmer {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(100%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :host([animated]) .skeleton::after {
      animation: none;
    }
  }
`;
