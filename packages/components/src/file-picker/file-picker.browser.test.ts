import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './file-picker.js';
import type { LmDropzone } from '../dropzone/dropzone.js';
import type { LmFilePicker } from './file-picker.js';
import { filePickerStyles } from './file-picker.styles.js';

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
  document.documentElement.removeAttribute('dir');
  resetViewport();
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
    const next = document.createElement('button');
    next.textContent = 'Next';
    picker.parentElement?.append(next);

    const browse = picker.shadowRoot?.querySelector<HTMLButtonElement>('.browse');
    picker.focus();
    expect(picker.shadowRoot?.activeElement).toBe(browse);

    await userEvent.keyboard('{Tab}');
    expect(picker.shadowRoot?.activeElement).not.toBe(browse);
    expect(document.activeElement).toBe(next);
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

  it('localizes labels/errors and supports RTL, mobile widths and forced colors', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const picker = createPicker();
    picker.required = true;
    await picker.updateComplete;

    const browse = picker.shadowRoot?.querySelector<HTMLButtonElement>('.browse');
    expect(browse?.textContent).toContain('Elegir archivo');
    expect(picker.matches(':dir(rtl)')).toBe(true);
    expect(picker.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    picker.reportValidity();
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Elige un archivo.',
    );

    select(picker, [file('ok.txt')]);
    await picker.updateComplete;
    expect(browse?.getAttribute('aria-invalid')).toBeNull();
    expect(picker.shadowRoot?.querySelector('.files')?.getAttribute('aria-label')).toBe(
      'Archivos seleccionados',
    );
    expect(picker.shadowRoot?.querySelector('.remove')?.getAttribute('aria-label')).toBe(
      'Quitar ok.txt',
    );

    picker.accept = 'text/plain';
    await picker.updateComplete;
    select(picker, [file('photo.png', 3, 'image/png')]);
    await picker.updateComplete;
    expect(picker.shadowRoot?.querySelector('.rejected')?.getAttribute('aria-label')).toBe(
      'Archivos rechazados',
    );
    expect(picker.shadowRoot?.querySelector('.rejected-reason')?.textContent).toContain(
      'Tipo de archivo no admitido',
    );

    const styles = filePickerStyles.cssText;
    expect(styles).toContain('padding-inline');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Mark');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
