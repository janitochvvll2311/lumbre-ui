import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './image-preview.js';
import type { LmImagePreview } from './image-preview.js';
import { imagePreviewStyles } from './image-preview.styles.js';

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
  document.documentElement.removeAttribute('dir');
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

  it('localizes metadata and states, mirrors in RTL and uses forced colors without motion', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const preview = createPreview();
    preview.alt = '';
    preview.size = 2048;
    await preview.updateComplete;

    const metadata = preview.shadowRoot?.querySelector('[part~="metadata"]');
    expect(metadata?.getAttribute('aria-label')).toBe('Metadatos de imagen');
    expect(metadata?.textContent).toContain('Nombre');
    expect(metadata?.textContent).toContain('Formato');
    expect(metadata?.textContent).toContain('Tamaño');

    preview.name = '';
    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('img')?.getAttribute('alt')).toBe(
      'Vista previa de imagen',
    );
    expect(preview.matches(':dir(rtl)')).toBe(true);
    expect(preview.tabIndex).toBe(-1);
    expect(preview.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    preview.src = '';
    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('[part~="empty"]')?.textContent).toContain(
      'Sin imagen',
    );

    preview.src = 'javascript:alert(1)';
    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain(
      'Origen de imagen no compatible',
    );

    const styles = imagePreviewStyles.cssText;
    expect(styles).toContain('container-type: inline-size');
    expect(styles).toContain('@container');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
