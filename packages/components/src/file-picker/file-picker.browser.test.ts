import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './file-picker.js';
import type { LmDropzone } from '../dropzone/dropzone.js';
import type { LmFilePicker } from './file-picker.js';

function file(name: string, size = 3, type = 'text/plain'): File {
  return new File([new Uint8Array(size)], name, { type });
}

function createPicker(options: Partial<LmFilePicker> = {}): LmFilePicker {
  const main = document.createElement('main');
  const picker = document.createElement('lm-file-picker') as LmFilePicker;
  picker.label = 'Attachments';
  Object.assign(picker, options);
  main.append(picker);
  document.body.append(main);
  return picker;
}

function select(picker: LmFilePicker, files: File[]): void {
  const input = picker.shadowRoot?.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error('Missing file input');
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  input.dispatchEvent(new Event('change'));
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-file-picker in the browser', () => {
  it('has no axe violations in light, dark, filled and invalid states', async () => {
    const picker = createPicker({ multiple: true, accept: 'image/*' });
    picker.helpText = 'Attach up to five images.';
    await picker.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await picker.updateComplete;
      await expectAxeClean();
    }

    document.documentElement.dataset.lmTheme = 'light';
    select(picker, [file('photo.png', 12, 'image/png'), file('notes.txt')]);
    await picker.updateComplete;
    await expectAxeClean();

    picker.invalid = true;
    picker.errorMessage = 'Remove the rejected file.';
    await picker.updateComplete;
    await expectAxeClean();
  });

  it('submits every file under the same field name', async () => {
    const form = document.createElement('form');
    const picker = document.createElement('lm-file-picker') as LmFilePicker;
    picker.name = 'attachments';
    picker.label = 'Attachments';
    picker.multiple = true;
    form.append(picker);
    document.body.append(form);
    await picker.updateComplete;

    select(picker, [file('a.txt'), file('b.txt')]);
    await picker.updateComplete;

    const values = new FormData(form).getAll('attachments');
    expect(values.map((value) => (value as File).name)).toEqual(['a.txt', 'b.txt']);
  });

  it('reports required and custom validity', async () => {
    const form = document.createElement('form');
    const picker = document.createElement('lm-file-picker') as LmFilePicker;
    picker.name = 'attachments';
    picker.label = 'Attachments';
    picker.required = true;
    form.append(picker);
    document.body.append(form);
    await picker.updateComplete;

    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('Please choose a file');

    select(picker, [file('a.txt')]);
    await picker.updateComplete;
    expect(form.checkValidity()).toBe(true);

    picker.setCustomValidity('Already attached elsewhere.');
    await picker.updateComplete;
    expect(form.checkValidity()).toBe(false);
    expect(picker.validationMessage).toContain('Already attached elsewhere.');
  });

  it('accepts dropped files through the nested dropzone', async () => {
    const picker = createPicker({ multiple: true });
    await picker.updateComplete;

    const zone = picker.shadowRoot?.querySelector<LmDropzone>('lm-dropzone');
    if (!zone) throw new Error('Missing dropzone');

    const transfer = new DataTransfer();
    transfer.items.add(file('dropped.txt'));

    for (const type of ['dragenter', 'dragover', 'drop']) {
      zone.dispatchEvent(
        new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: transfer }),
      );
    }
    await picker.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(picker.files.map((item) => item.name)).toEqual(['dropped.txt']);
  });

  it('moves focus to the browse button', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    const browse = picker.shadowRoot?.querySelector<HTMLButtonElement>('.browse');
    picker.focus();
    expect(picker.shadowRoot?.activeElement).toBe(browse);

    await userEvent.keyboard('{Tab}');
    expect(picker.shadowRoot?.activeElement).not.toBe(browse);
  });

  it('opens the native picker from the browse button', async () => {
    const picker = createPicker();
    await picker.updateComplete;

    const input = picker.shadowRoot?.querySelector<HTMLInputElement>('input[type="file"]');
    let clicked = 0;
    input?.addEventListener('click', (event) => {
      event.preventDefault();
      clicked += 1;
    });

    picker.shadowRoot?.querySelector<HTMLButtonElement>('.browse')?.click();
    expect(clicked).toBe(1);
  });
});
