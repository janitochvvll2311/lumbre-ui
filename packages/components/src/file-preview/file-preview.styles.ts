import { css } from 'lit';

export const filePreviewStyles = css`
  :host {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    min-inline-size: 0;
    color-scheme: inherit;

    --lm-file-preview-bg: transparent;
    --lm-file-preview-fg: inherit;
    --lm-file-preview-radius: var(--lm-radius-md, 0.5rem);
    --lm-file-preview-min-size: 8rem;
    --lm-file-preview-padding: var(--lm-space-3, 0.75rem);
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  .preview {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: var(--lm-file-preview-min-size);
    overflow: hidden;
    border-radius: var(--lm-file-preview-radius);
    background: var(--lm-file-preview-bg);
    color: var(--lm-file-preview-fg);
    container-type: size;
  }

  .image,
  .video {
    display: block;
    max-inline-size: 100%;
    max-block-size: 100%;
    object-fit: contain;
  }

  .image {
    inline-size: auto;
    block-size: auto;
  }

  .audio {
    display: block;
    inline-size: min(100% - var(--lm-file-preview-padding) * 2, 24rem);
  }

  .text {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    padding: var(--lm-file-preview-padding);
    overflow: auto;
    font-family: var(--lm-font-mono, ui-monospace, monospace);
    font-size: var(--lm-font-size-sm, 0.8125rem);
    line-height: 1.55;
    tab-size: 2;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .fallback {
    display: grid;
    place-content: center;
    justify-items: center;
    gap: var(--lm-space-2, 0.5rem);
    inline-size: 100%;
    block-size: 100%;
    padding: var(--lm-file-preview-padding);
    text-align: center;
  }

  .fallback lm-file-icon {
    --lm-file-icon-size: min(55cqw, 55cqh, 8rem);
  }

  .fallback.has-error lm-file-icon {
    --lm-file-icon-size: min(40cqw, 40cqh, 6rem);
  }

  .error {
    margin: 0;
    color: var(--lm-color-text-muted, inherit);
    font-size: var(--lm-font-size-sm, 0.8125rem);
  }

  @media (forced-colors: active) {
    .preview {
      outline: 1px solid CanvasText;
    }

    .error {
      color: CanvasText;
    }
  }
`;
