import { afterEach, describe, expect, it, vi } from 'vitest';
import './file-picker.js';
import type { LmDropzone } from '../dropzone/dropzone.js';
import type { LmFilePicker } from './file-picker.js';

function file(name: string, size = 3, type = 'text/plain'): File {
  return new File([new Uint8Array(size)], name, { type });
}

function createPicker(options: Partial<LmFilePicker> = {}): LmFilePicker {
  const picker = document.createElement('lm-file-picker') as LmFilePicker;
  picker.label = 'Attachments';
  Object.assign(picker, options);
  document.body.append(picker);
  return picker;
}

function select(picker: LmFilePicker, files: File[]): void {
  const input = picker.shadowRoot?.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error('Missing file input');
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  input.dispatchEvent(new Event('change'));
}

function drop(picker: LmFilePicker, files: File[]): void {
  const zone = picker.shadowRoot?.querySelector<LmDropzone>('lm-dropzone');
  if (!zone) throw new Error('Missing dropzone');
  const transfer = {
    types: files.length ? ['Files'] : [],
    files,
    getData: () => '',
    items: [],
  } as unknown as DataTransfer;
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: transfer });
  zone.dispatchEvent(event);
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-file-picker', () => {
  it('renders the field, dropzone and browse button by default', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    expect(picker.shadowRoot?.querySelector('.label')?.textContent).toContain('Attachments');
    expect(picker.shadowRoot?.querySelector('lm-dropzone')).not.toBeNull();
    expect(picker.shadowRoot?.querySelector('.browse')?.getAttribute('type')).toBe('button');
    expect(picker.shadowRoot?.querySelector('input[type="file"]')).not.toBeNull();
  });

  it('hides the dropzone when dropzone is false', async () => {
    const picker = createPicker({ dropzone: false });
    await picker.updateComplete;

    expect(picker.shadowRoot?.querySelector('lm-dropzone')).toBeNull();
    expect(picker.shadowRoot?.querySelector('.browse')).not.toBeNull();
  });

  it('adds files selected through the native input and emits lm-change', async () => {
    const picker = createPicker({ multiple: true });
    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    await picker.updateComplete;

    select(picker, [file('a.txt'), file('b.txt')]);
    await picker.updateComplete;

    expect(picker.files.map((item) => item.name)).toEqual(['a.txt', 'b.txt']);
    expect(picker.shadowRoot?.querySelectorAll('.file')).toHaveLength(2);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail.files).toHaveLength(2);
  });

  it('accepts drops through the nested dropzone', async () => {
    const picker = createPicker({ multiple: true });
    await picker.updateComplete;

    drop(picker, [file('dropped.txt')]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await picker.updateComplete;

    expect(picker.files.map((item) => item.name)).toEqual(['dropped.txt']);
  });

  it('rejects files by type and keeps valid ones', async () => {
    const picker = createPicker({ accept: 'image/*', multiple: true });
    const onReject = vi.fn();
    picker.addEventListener('lm-reject', onReject);
    await picker.updateComplete;

    select(picker, [file('photo.png', 3, 'image/png'), file('notes.txt')]);
    await picker.updateComplete;

    expect(picker.files.map((item) => item.name)).toEqual(['photo.png']);
    expect((onReject.mock.lastCall?.[0] as CustomEvent).detail.rejected).toEqual([
      { file: expect.objectContaining({ name: 'notes.txt' }), reason: 'type' },
    ]);
    expect(picker.shadowRoot?.querySelector('.rejected')?.textContent).toContain('notes.txt');
  });

  it('rejects files outside the size limits', async () => {
    const picker = createPicker({ minSize: 10, maxSize: 20, multiple: true });
    const onReject = vi.fn();
    picker.addEventListener('lm-reject', onReject);
    await picker.updateComplete;

    select(picker, [file('small.txt', 5), file('ok.txt', 15), file('large.txt', 25)]);
    await picker.updateComplete;

    expect(picker.files.map((item) => item.name)).toEqual(['ok.txt']);
    expect(
      (onReject.mock.lastCall?.[0] as CustomEvent).detail.rejected.map(
        (item: { reason: string }) => item.reason,
      ),
    ).toEqual(['size', 'size']);
  });

  it('enforces a single file and the max files count', async () => {
    const single = createPicker();
    await single.updateComplete;
    select(single, [file('one.txt'), file('two.txt')]);
    await single.updateComplete;
    expect(single.files.map((item) => item.name)).toEqual(['one.txt']);

    const limited = createPicker({ multiple: true, maxFiles: 1 });
    await limited.updateComplete;
    select(limited, [file('one.txt'), file('two.txt')]);
    await limited.updateComplete;
    expect(limited.files.map((item) => item.name)).toEqual(['one.txt']);
  });

  it('enforces the total size across the selection', async () => {
    const picker = createPicker({ multiple: true, maxTotalSize: 10 });
    const onReject = vi.fn();
    picker.addEventListener('lm-reject', onReject);
    await picker.updateComplete;

    select(picker, [file('a.txt', 6), file('b.txt', 6)]);
    await picker.updateComplete;

    expect(picker.files.map((item) => item.name)).toEqual(['a.txt']);
    expect((onReject.mock.lastCall?.[0] as CustomEvent).detail.rejected[0].reason).toBe('total');
  });

  it('removes and clears files without duplicates', async () => {
    const picker = createPicker({ multiple: true });
    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    await picker.updateComplete;

    const first = file('a.txt');
    select(picker, [first, file('b.txt')]);
    await picker.updateComplete;

    picker.remove(first);
    await picker.updateComplete;
    expect(picker.files.map((item) => item.name)).toEqual(['b.txt']);

    picker.clear();
    await picker.updateComplete;
    expect(picker.files).toEqual([]);
    expect(picker.shadowRoot?.querySelector('.files')).toBeNull();
    expect(onChange).toHaveBeenCalled();
  });

  it('marks a required selection as invalid when touched', async () => {
    const picker = createPicker({ required: true });
    const onChange = vi.fn();
    picker.addEventListener('lm-change', onChange);
    await picker.updateComplete;

    picker.markTouched();
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.help.error')).not.toBeNull();

    select(picker, [file('a.txt')]);
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.help.error')).toBeNull();
    expect(onChange).toHaveBeenCalled();
  });

  it('resets the selection through the form callback', async () => {
    const picker = createPicker({ multiple: true });
    await picker.updateComplete;

    select(picker, [file('a.txt')]);
    await picker.updateComplete;
    picker.formResetCallback();
    await picker.updateComplete;

    expect(picker.files).toEqual([]);
  });
});
