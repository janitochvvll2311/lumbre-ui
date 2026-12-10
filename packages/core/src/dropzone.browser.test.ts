import { afterEach, describe, expect, it, vi } from 'vitest';
import { DropzoneController, type DropResult } from './dropzone.js';

function createHost(): HTMLElement {
  const host = document.createElement('div');
  host.style.cssText = 'inline-size:12rem;block-size:6rem';
  document.body.append(host);
  return host;
}

function transferWithFile(name = 'a.txt', type = 'text/plain'): DataTransfer {
  const transfer = new DataTransfer();
  transfer.items.add(new File(['hello'], name, { type }));
  return transfer;
}

function dragEvent(type: string, dataTransfer: DataTransfer): DragEvent {
  return new DragEvent(type, {
    bubbles: true,
    cancelable: true,
    dataTransfer,
  });
}

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('DropzoneController in the browser', () => {
  it('tracks drag state and delivers files, links and text', async () => {
    const host = createHost();
    const onDrop = vi.fn();
    const controller = new DropzoneController(host, { multiple: true, onDrop });

    const transfer = transferWithFile();
    transfer.setData('text/plain', 'https://lumbre.dev');
    transfer.setData('text/uri-list', 'https://lumbre.dev/docs');

    host.dispatchEvent(dragEvent('dragenter', transfer));
    expect(host.hasAttribute('data-drop-active')).toBe(true);
    expect(controller.dragging).toBe(true);

    const onEvent = vi.fn();
    host.addEventListener('lm-drop', onEvent);
    host.dispatchEvent(dragEvent('drop', transfer));
    await settle();

    expect(host.hasAttribute('data-drop-active')).toBe(false);
    expect(controller.dragging).toBe(false);
    const result = (onEvent.mock.lastCall?.[0] as CustomEvent<DropResult>).detail;
    expect(result.accepted).toBe(true);
    expect(result.files.map((file) => file.name)).toEqual(['a.txt']);
    expect(result.payload.links).toContain('https://lumbre.dev/docs');
    expect(result.payload.text).toBe('https://lumbre.dev');
    expect(onDrop).toHaveBeenCalledWith(result);

    controller.destroy();
  });

  it('filters files by accept and multiple', async () => {
    const host = createHost();
    const onDrop = vi.fn();
    const controller = new DropzoneController(host, {
      accept: 'image/*',
      multiple: false,
      onDrop,
    });

    const transfer = new DataTransfer();
    transfer.items.add(new File(['a'], 'a.png', { type: 'image/png' }));
    transfer.items.add(new File(['b'], 'b.png', { type: 'image/png' }));
    transfer.items.add(new File(['c'], 'c.txt', { type: 'text/plain' }));
    host.dispatchEvent(dragEvent('drop', transfer));
    await settle();

    const result = onDrop.mock.lastCall?.[0] as DropResult;
    expect(result.files.map((file) => file.name)).toEqual(['a.png']);
    expect(result.rejected.map((item) => item.reason)).toEqual(['multiple', 'type']);

    controller.destroy();
  });

  it('accepts pasted files when paste is enabled', async () => {
    const host = createHost();
    const onDrop = vi.fn();
    const controller = new DropzoneController(host, { paste: true, onDrop });

    const paste = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(paste, 'clipboardData', {
      value: transferWithFile('pasted.txt'),
    });
    host.dispatchEvent(paste);
    await settle();

    expect(onDrop).toHaveBeenCalled();
    expect((onDrop.mock.lastCall?.[0] as DropResult).files[0]?.name).toBe('pasted.txt');

    controller.destroy();
  });

  it('ignores everything while disabled', async () => {
    const host = createHost();
    const onDrop = vi.fn();
    const controller = new DropzoneController(host, {
      disabled: () => true,
      onDrop,
    });

    host.dispatchEvent(dragEvent('dragenter', transferWithFile()));
    host.dispatchEvent(dragEvent('drop', transferWithFile()));
    await settle();

    expect(host.hasAttribute('data-drop-active')).toBe(false);
    expect(onDrop).not.toHaveBeenCalled();

    controller.destroy();
  });
});
