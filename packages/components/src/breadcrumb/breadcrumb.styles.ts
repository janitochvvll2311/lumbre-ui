import { css } from 'lit';

export const breadcrumbStyles = css`
  :host {
    display: block;

    --lm-breadcrumb-gap: var(--lm-space-2, 0.5rem);
    --lm-breadcrumb-separator-color: var(--lm-color-text-muted, #5b6472);
    --lm-breadcrumb-link-color: var(--lm-color-accent-text, #2a3f9e);
    --lm-breadcrumb-current-color: var(--lm-color-text, #16181d);
  }

  .nav {
    min-inline-size: 0;
  }

  .list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--lm-breadcrumb-gap);
    margin: 0;
    padding: 0;
    list-style: none;
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }
`;

export const breadcrumbItemStyles = css`
  :host {
    display: inline-flex;
    align-items: center;
    gap: var(--lm-breadcrumb-gap, var(--lm-space-2, 0.5rem));
    min-inline-size: 0;
  }

  .separator {
    color: var(--lm-breadcrumb-separator-color, var(--lm-color-text-muted, #5b6472));
  }

  :host(:first-child) .separator,
  :host([first]) .separator {
    display: none;
  }

  .link {
    min-inline-size: 0;
    overflow-wrap: anywhere;
    color: var(--lm-breadcrumb-current-color, var(--lm-color-text, #16181d));
    text-decoration: none;
  }

  a.link {
    color: var(--lm-breadcrumb-link-color, var(--lm-color-accent-text, #2a3f9e));
    text-decoration: underline;
    text-underline-offset: 0.15em;
  }

  .link.current {
    color: var(--lm-breadcrumb-current-color, var(--lm-color-text, #16181d));
    font-weight: var(--lm-weight-medium, 500);
  }

  a.link:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
    border-radius: var(--lm-radius-sm, 0.375rem);
  }

  @media (forced-colors: active) {
    a.link {
      color: LinkText;
    }

    a.link:focus-visible {
      outline-color: Highlight;
    }

    .link.current {
      color: CanvasText;
    }
  }
`;
