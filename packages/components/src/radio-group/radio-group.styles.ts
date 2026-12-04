import { css } from 'lit';

export const radioGroupStyles = css`
  :host {
    display: block;

    --lm-radio-group-gap: var(--lm-space-2, 0.5rem);
    --lm-radio-group-font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--lm-space-1, 0.25rem);
    min-inline-size: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .label {
    padding: 0;
    color: var(--lm-color-text, #16181d);
    font-family: var(--lm-radio-group-font-family);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .required {
    margin-inline-start: 0.125rem;
    color: var(--lm-color-danger-text, #b42333);
  }

  .options {
    display: flex;
    flex-direction: column;
    gap: var(--lm-radio-group-gap);
  }

  :host([orientation='horizontal']) .options {
    flex-direction: row;
    flex-wrap: wrap;
    gap: var(--lm-space-4, 1rem);
  }

  .help {
    color: var(--lm-color-text-muted, #5b6472);
    font-family: var(--lm-radio-group-font-family);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    line-height: var(--lm-text-sm-line, 1.125rem);
  }

  .help.error {
    color: var(--lm-color-danger-text, #b42333);
  }

  .live {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  @media (forced-colors: active) {
    .help.error {
      color: Mark;
    }
  }
`;
