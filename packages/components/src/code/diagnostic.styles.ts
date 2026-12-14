import { css } from 'lit';

/** Wavy underlines shared by the diagnostic overlays. */
export const codeDiagnosticStyles = css`
  .token.diagnostic {
    text-decoration-line: underline;
    text-decoration-skip-ink: none;
    text-decoration-style: wavy;
    text-decoration-thickness: 1.5px;
    text-underline-offset: 3px;
  }

  .token.diagnostic-error {
    text-decoration-color: var(--lm-color-danger-text, #b42333);
  }

  .token.diagnostic-warning {
    text-decoration-color: var(--lm-color-warning-text, #7a4d0f);
  }

  .token.diagnostic-info {
    text-decoration-color: var(--lm-color-accent-text, #2a3f9e);
  }
`;
