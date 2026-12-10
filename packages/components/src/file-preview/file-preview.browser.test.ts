import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './file-preview.js';
import type { LmFileIcon } from '../file-icon/file-icon.js';
import type { LmFilePreview } from './file-preview.js';

const PNG = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  ),
  (char) => char.charCodeAt(0),
);

function file(name: string, type: string, content: BlobPart = 'content'): File {
  return new File([content], name, { type });
}

function createPreview(options: Partial<LmFilePreview> = {}): LmFilePreview {
  const main = document.createElement('main');
  const preview = document.createElement('lm-file-preview') as LmFilePreview;
  Object.assign(preview, options);
  main.append(preview);
  document.body.append(main);
  return preview;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-file-preview in the browser', () => {
  it('has no axe violations for an image preview', async () => {
    const preview = createPreview({
      file: file('pixel.png', 'image/png', PNG),
      alt: 'One pixel',
    });
    await preview.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await preview.updateComplete;
      await expectAxeClean();
    }
  });

  it('has no axe violations for a text preview', async () => {
    const preview = createPreview({
      file: file('notes.txt', 'text/plain', 'First line\nSecond line'),
    });
    await preview.updateComplete;
    await expectAxeClean();
  });

  it('has no axe violations for the icon fallback', async () => {
    const preview = createPreview({ file: file('archive.zip', 'application/zip') });
    await preview.updateComplete;
    await expectAxeClean();
  });

  it('scales the fallback icon to the preview area', async () => {
    const preview = createPreview({
      file: file('archive.zip', 'application/zip'),
      alt: 'Archive',
    });
    preview.style.blockSize = '20rem';
    await preview.updateComplete;

    const icon = preview.shadowRoot?.querySelector<LmFileIcon>('lm-file-icon');
    const rect = icon?.getBoundingClientRect();
    expect(rect?.width).toBeGreaterThan(80);
    expect(Math.abs((rect?.width ?? 0) - (rect?.height ?? 0))).toBeLessThan(2);

    await icon?.updateComplete;
    const badge = icon?.shadowRoot?.querySelector<HTMLElement>('[part~="extension"]');
    const badgeFontSize = badge ? parseFloat(getComputedStyle(badge).fontSize) : 0;
    expect(badgeFontSize).toBeGreaterThan(16);
  });
});
