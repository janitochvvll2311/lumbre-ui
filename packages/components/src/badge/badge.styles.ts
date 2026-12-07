import { css } from 'lit';

export const badgeStyles = css`
  :host {
    display: inline-flex;
    vertical-align: middle;

    --lm-badge-tone: var(--lm-color-text-muted, #5b6472);
    --lm-badge-text: var(--lm-color-text, #16181d);
    --lm-badge-bg: color-mix(in srgb, var(--lm-badge-tone) 9%, transparent);
    --lm-badge-border: color-mix(in srgb, var(--lm-badge-tone) 40%, transparent);
    --lm-badge-color: var(--lm-badge-text);
    --lm-badge-solid-bg: var(--lm-color-text, #16181d);
    --lm-badge-solid-fg: var(--lm-color-bg, #f6f7f9);
    --lm-badge-padding-inline: var(--lm-space-2, 0.5rem);
    --lm-badge-padding-block: 0.125rem;
    --lm-badge-font-size: var(--lm-text-xs-size, 0.75rem);
    --lm-badge-line-height: var(--lm-text-xs-line, 1rem);
    --lm-badge-radius: var(--lm-radius-sm, 0.375rem);
  }

  :host([tone='primary']) {
    --lm-badge-tone: var(--lm-color-accent, #4666e0);
    --lm-badge-text: var(--lm-color-accent-text, #2a3f9e);
    --lm-badge-solid-bg: var(--lm-color-accent, #4666e0);
    --lm-badge-solid-fg: var(--lm-color-on-accent, #ffffff);
  }

  :host([tone='success']) {
    --lm-badge-tone: var(--lm-color-success, #1f9d74);
    --lm-badge-text: var(--lm-color-success-text, #0e7a57);
    --lm-badge-solid-bg: light-dark(
      var(--lm-color-success-text, #0e7a57),
      var(--lm-color-success, #52d1a4)
    );
    --lm-badge-solid-fg: light-dark(#ffffff, #0b0d12);
  }

  :host([tone='warning']) {
    --lm-badge-tone: var(--lm-color-warning, #a86b00);
    --lm-badge-text: var(--lm-color-warning-text, #8a5a00);
    --lm-badge-solid-bg: light-dark(
      var(--lm-color-warning-text, #8a5a00),
      var(--lm-color-warning, #f3c969)
    );
    --lm-badge-solid-fg: light-dark(#ffffff, #0b0d12);
  }

  :host([tone='danger']) {
    --lm-badge-tone: var(--lm-color-danger, #c92a3a);
    --lm-badge-text: var(--lm-color-danger-text, #b42333);
    --lm-badge-solid-bg: light-dark(
      var(--lm-color-danger-text, #b42333),
      var(--lm-color-danger, #ff7d8a)
    );
    --lm-badge-solid-fg: light-dark(#ffffff, #0b0d12);
  }

  :host([variant='solid']) {
    --lm-badge-bg: var(--lm-badge-solid-bg);
    --lm-badge-color: var(--lm-badge-solid-fg);
    --lm-badge-border: transparent;
  }

  :host([variant='outline']) {
    --lm-badge-bg: transparent;
    --lm-badge-color: var(--lm-badge-text);
    --lm-badge-border: var(--lm-badge-tone);
  }

  :host([size='sm']) {
    --lm-badge-padding-block: 0;
    --lm-badge-padding-inline: var(--lm-space-1, 0.25rem);
    --lm-badge-font-size: 0.6875rem;
    --lm-badge-line-height: var(--lm-text-xs-line, 1rem);
  }

  :host([size='lg']) {
    --lm-badge-padding-inline: var(--lm-space-3, 0.75rem);
    --lm-badge-padding-block: var(--lm-space-1, 0.25rem);
    --lm-badge-font-size: var(--lm-text-sm-size, 0.8125rem);
    --lm-badge-line-height: var(--lm-text-sm-line, 1.125rem);
  }

  :host([pill]) {
    --lm-badge-radius: var(--lm-radius-full, 999px);
  }

  .base {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    max-inline-size: 100%;
    padding-block: var(--lm-badge-padding-block);
    padding-inline: var(--lm-badge-padding-inline);
    border: 1px solid var(--lm-badge-border);
    border-radius: var(--lm-badge-radius);
    background: var(--lm-badge-bg);
    color: var(--lm-badge-color);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-badge-font-size);
    font-weight: var(--lm-weight-medium, 500);
    line-height: var(--lm-badge-line-height);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (forced-colors: active) {
    .base {
      border-color: CanvasText;
    }
  }
`;
