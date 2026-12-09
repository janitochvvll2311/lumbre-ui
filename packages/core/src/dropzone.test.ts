import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DropzoneController,
  extractDropPayload,
  fileMatchesAccept,
  filesFromEntries,
  parseAccept,
  type DropPayload,
} from './dropzone.js';

interface FakeTransferOptions {
  files?: File[];
  data?: Record<string, string>;
}

function makeTransfer(options: FakeTransferOptions = {}): DataTransfer {
  const files = options.files ?? [];
  const data = options.data ?? {};
  const types = [...(files.length ? ['Files'] : []), ...Object.keys(data)];
  return {
    types,
    files,
    getData: (type: string) => data[type] ?? '',
    items: [],
  } as unknown as DataTransfer;
}

function dropEvent(transfer: DataTransfer): Event {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: transfer });
  return event;
}

function dragEvent(type: string, transfer: DataTransfer): Event {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: transfer });
  return event;
}

function file(name: string, type = 'text/plain', size = 4): File {
  return new File(['x'.repeat(size)], name, { type });
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('dropzone helpers', () => {
  it('parses and matches native accept tokens', () => {
    expect(parseAccept('image/*, .pdf, TEXT/CSV')).toEqual(['image/*', '.pdf', 'text/csv']);
    expect(fileMatchesAccept(file('a.png', 'image/png'), 'image/*')).toBe(true);
    expect(fileMatchesAccept(file('a.pdf', 'application/pdf'), '.pdf')).toBe(true);
    expect(fileMatchesAccept(file('a.csv', 'text/csv'), 'TEXT/CSV')).toBe(true);
    expect(fileMatchesAccept(file('a.txt', 'text/plain'), 'image/*')).toBe(false);
  });

  it('extracts files, links, text, html and custom data', () => {
    const payload = extractDropPayload(
      makeTransfer({
        files: [file('a.txt')],
        data: {
          'text/plain': 'Hello',
          'text/html': '<b>Hello</b>',
          'text/uri-list': '# comment\r\nhttps://example.com\r\nmailto:hi@example.com',
          'application/x-lumbre-item': '{"id":7}',
        },
      }),
    );

    expect(payload.files).toHaveLength(1);
    expect(payload.links).toEqual(['https://example.com', 'mailto:hi@example.com']);
    expect(payload.text).toBe('Hello');
    expect(payload.html).toBe('<b>Hello</b>');
    expect(payload.data['application/x-lumbre-item']).toBe('{"id":7}');
  });

  it('detects links in text/plain', () => {
    const payload = extractDropPayload(
      makeTransfer({ data: { 'text/plain': 'https://lumbre.dev/docs' } }),
    );
    expect(payload.links).toEqual(['https://lumbre.dev/docs']);
  });

  it('validates accept, size and multiple limits', () => {
    const host = document.createElement('div');
    const controller = new DropzoneController(host, {
      accept: 'image/*',
      multiple: false,
      maxSize: 10,
    });

    const first = controller.validate([file('a.png', 'image/png', 4)]);
    expect(first.accepted).toHaveLength(1);

    const second = controller.validate([
      file('a.png', 'image/png', 4),
      file('b.png', 'image/png', 4),
      file('c.txt', 'text/plain', 4),
      file('big.png', 'image/png', 20),
    ]);
    expect(second.accepted.map((item) => item.name)).toEqual(['a.png']);
    expect(second.rejected.map((item) => item.reason)).toEqual(['multiple', 'type', 'size']);

    controller.destroy();
  });

  it('honors maxFiles', () => {
    const host = document.createElement('div');
    const controller = new DropzoneController(host, { multiple: true, maxFiles: 2 });
    const result = controller.validate([file('a.txt'), file('b.txt'), file('c.txt')]);
    expect(result.accepted.map((item) => item.name)).toEqual(['a.txt', 'b.txt']);
    expect(result.rejected[0]?.reason).toBe('count');
    controller.destroy();
  });
});

describe('DropzoneController', () => {
  it('tracks the drag state and emits a generic drop', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const onDrop = vi.fn();
    const onDrag = vi.fn();
    const controller = new DropzoneController(host, {
      multiple: true,
      onDrop,
      onDragStateChange: onDrag,
    });

    const transfer = makeTransfer({
      files: [file('a.txt')],
      data: { 'text/plain': 'https://example.com' },
    });
    host.dispatchEvent(dragEvent('dragenter', transfer));
    expect(host.hasAttribute('data-drop-active')).toBe(true);
    expect(onDrag).toHaveBeenLastCalledWith({ active: true });

    host.dispatchEvent(dragEvent('dragleave', transfer));
    expect(host.hasAttribute('data-drop-active')).toBe(false);

    host.dispatchEvent(dragEvent('dragenter', transfer));
    const detail = vi.fn();
    host.addEventListener('lm-drop', detail);
    host.dispatchEvent(dropEvent(transfer));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(host.hasAttribute('data-drop-active')).toBe(false);
    expect(detail).toHaveBeenCalled();
    const result = (detail.mock.lastCall?.[0] as CustomEvent).detail as {
      accepted: boolean;
      files: File[];
      payload: DropPayload;
    };
    expect(result.accepted).toBe(true);
    expect(result.files.map((item) => item.name)).toEqual(['a.txt']);
    expect(result.payload.links).toEqual(['https://example.com']);
    expect(onDrop).toHaveBeenCalled();

    controller.destroy();
  });

  it('rejects the whole payload with acceptDrop', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const onDrop = vi.fn();
    const controller = new DropzoneController(host, {
      acceptDrop: () => false,
      onDrop,
    });

    host.dispatchEvent(dropEvent(makeTransfer({ data: { 'text/plain': 'hello' } })));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onDrop.mock.lastCall?.[0]).toMatchObject({ accepted: false });
    controller.destroy();
  });

  it('accepts pasted files only when paste is enabled', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const onDrop = vi.fn();
    const controller = new DropzoneController(host, { paste: true, onDrop });

    const paste = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(paste, 'clipboardData', {
      value: makeTransfer({ files: [file('a.txt')] }),
    });
    host.dispatchEvent(paste);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onDrop).toHaveBeenCalled();
    controller.destroy();
  });
});

describe('filesFromEntries', () => {
  it('walks directories up to the configured depth', async () => {
    const reader = (batch: unknown[]) => {
      let done = false;
      return {
        readEntries: (success: (entries: unknown[]) => void) => {
          const result = done ? [] : batch;
          done = true;
          success(result);
        },
      };
    };
    const leaf = {
      isFile: true,
      isDirectory: false,
      name: 'leaf.txt',
      file: (success: (file: File) => void) => success(file('leaf.txt')),
    };
    const nested = {
      isDirectory: true,
      isFile: false,
      name: 'nested',
      createReader: () => reader([leaf]),
    };
    const root = {
      isDirectory: true,
      isFile: false,
      name: 'root',
      createReader: () => reader([nested]),
    };

    const files = await filesFromEntries([root] as never, {
      directories: true,
      maxDepth: 3,
      maxFiles: 10,
    });
    expect(files.map((item) => item.name)).toEqual(['leaf.txt']);

    const shallow = await filesFromEntries([root] as never, {
      directories: true,
      maxDepth: 1,
      maxFiles: 10,
    });
    expect(shallow).toHaveLength(0);
  });
});
