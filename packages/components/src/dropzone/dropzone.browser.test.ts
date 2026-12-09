import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './dropzone.js';
import type { LmDropzone } from './dropzone.js';
import type { DropResult } from '@lumbre-ui/core';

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
});
