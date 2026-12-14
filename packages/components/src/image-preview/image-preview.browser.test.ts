import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './image-preview.js';
import type { LmImagePreview } from './image-preview.js';

const DATA =
  'data:image/svg+xml;charset=utf-8,%3Csvg%20viewBox%3D%220%200%2040%2040%22%3E%3Crect%20width%3D%2240%22%20height%3D%2240%22%20fill%3D%22%234666e0%22%2F%3E%3C%2Fsvg%3E';

function createPreview(): LmImagePreview {
  const preview = document.createElement('lm-image-preview') as LmImagePreview;
  preview.src = DATA;
  preview.alt = 'Blue tile';
  preview.name = 'tile.svg';
  const main = document.createElement('main');
  main.append(preview);
  document.body.append(main);
  return preview;
}

afterEach(() => {
  resetViewport();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('data-viewport');
});

describe('lm-image-preview in the browser', () => {
  it('is axe clean in light and dark themes', async () => {
    const preview = createPreview();
    await preview.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 50));
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await preview.updateComplete;
      await expectAxeClean();
    }
  });

  it('does not overflow narrow viewports', async () => {
    setViewport('mobile');
    const host = document.createElement('div');
    host.style.maxInlineSize = '200px';
    const preview = createPreview();
    host.append(preview);
    document.body.append(host);
    await preview.updateComplete;
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth,
    );
  });
});
