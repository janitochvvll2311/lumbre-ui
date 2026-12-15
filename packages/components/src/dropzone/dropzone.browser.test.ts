import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './dropzone.js';
import type { LmDropzone } from './dropzone.js';
import type { DropResult } from '@lumbre-ui/core';
import { dropzoneStyles } from './dropzone.styles.js';

function createDropzone(): LmDropzone {
  const main = document.createElement('main');
  const zone = document.createElement('lm-dropzone') as LmDropzone;
  zone.label = 'Upload area';
  zone.textContent = 'Drop files, links or items';
  main.append(zone);
  document.body.append(main);
  return zone;
}

function transfer(): DataTransfer {
  const transfer = new DataTransfer();
  transfer.items.add(new File(['hello'], 'photo.png', { type: 'image/png' }));
  transfer.setData('application/x-lumbre-element', '{"id":7}');
  transfer.setData('text/uri-list', 'https://lumbre.dev');
  return transfer;
}

function dragEvent(type: string, dataTransfer: DataTransfer): DragEvent {
  return new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer });
}

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-dropzone in the browser', () => {
  it('has no axe violations in light, dark and drag states', async () => {
    const zone = createDropzone();
    await zone.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await zone.updateComplete;
      await expectAxeClean();
    }

    document.documentElement.dataset.lmTheme = 'light';
    zone.dispatchEvent(dragEvent('dragenter', transfer()));
    await zone.updateComplete;
    await expectAxeClean();
    zone.dispatchEvent(dragEvent('dragleave', transfer()));
  });

  it('emits a generic payload with files, links and custom data', async () => {
    const zone = createDropzone();
    zone.accept = 'image/*';
    await zone.updateComplete;

    const onDrop = vi.fn();
    zone.addEventListener('lm-drop', onDrop);
    zone.dispatchEvent(dragEvent('dragenter', transfer()));
    expect(zone.hasAttribute('data-drop-active')).toBe(true);
    expect(zone.dragging).toBe(true);

    zone.dispatchEvent(dragEvent('drop', transfer()));
    await settle();

    const result = (onDrop.mock.lastCall?.[0] as CustomEvent<DropResult>).detail;
    expect(result.accepted).toBe(true);
    expect(result.files[0]?.name).toBe('photo.png');
    expect(result.payload.links).toContain('https://lumbre.dev');
    expect(result.payload.data['application/x-lumbre-element']).toBe('{"id":7}');
    expect(zone.hasAttribute('data-drop-active')).toBe(false);
  });

  it('applies the configured file limits', async () => {
    const zone = createDropzone();
    zone.accept = 'text/plain';
    zone.maxSize = 2;
    await zone.updateComplete;

    const onDrop = vi.fn();
    zone.addEventListener('lm-drop', onDrop);
    zone.dispatchEvent(dragEvent('drop', transfer()));
    await settle();

    const result = (onDrop.mock.lastCall?.[0] as CustomEvent<DropResult>).detail;
    expect(result.files).toHaveLength(0);
    expect(result.rejected[0]?.reason).toBe('type');
  });

  it('localizes default copy and supports RTL, disabled and reduced-motion states', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const zone = document.createElement('lm-dropzone') as LmDropzone;
    const main = document.createElement('main');
    main.append(zone);
    document.body.append(main);
    await zone.updateComplete;

    const base = zone.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('role')).toBe('group');
    expect(base?.getAttribute('aria-label')).toBe('Zona de descarte');
    expect(base?.textContent).toContain('Suelta archivos, enlaces o elementos aquí');
    expect(zone.matches(':dir(rtl)')).toBe(true);
    expect(zone.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    zone.disabled = true;
    await zone.updateComplete;
    expect(getComputedStyle(zone).pointerEvents).toBe('none');
    expect(getComputedStyle(zone).opacity).toBe('0.55');

    const styles = dropzoneStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Highlight');

    zone.disabled = false;
    await zone.updateComplete;
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
