// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/file-picker';
import '@lumbre-ui/components/select';
import type { LmFilePicker, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="file-picker">
      <h2>File picker</h2>
      <div class="demo-controls">
        <lm-select id="picker-accept" label="Accept" value="image/*,.pdf">
          <option value="">Any file</option>
          <option value="image/*,.pdf">Images and PDFs</option>
          <option value=".csv">CSV only</option>
        </lm-select>
        <lm-select id="picker-multiple" label="Multiple" value="yes">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="picker-max-files" label="Max files" value="5">
          <option value="">None</option>
          <option value="1">1</option>
          <option value="5">5</option>
        </lm-select>
        <lm-select id="picker-max-size" label="Max size" value="5242880">
          <option value="">None</option>
          <option value="1024">1 KB</option>
          <option value="5242880">5 MB</option>
        </lm-select>
        <lm-select id="picker-max-total" label="Max total size" value="10485760">
          <option value="">None</option>
          <option value="10485760">10 MB</option>
        </lm-select>
        <lm-select id="picker-min-size" label="Min size" value="">
          <option value="">None</option>
          <option value="1">1 byte</option>
          <option value="1024">1 KB</option>
        </lm-select>
        <lm-select id="picker-help" label="Help text" value="Images or PDFs, up to 5 MB each.">
          <option value="Images or PDFs, up to 5 MB each.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="picker-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Choose a valid file.">Custom error</option>
        </lm-select>
        <lm-select id="picker-dropzone" label="Dropzone" value="yes">
          <option value="no">Button only</option>
          <option value="yes">Visible</option>
        </lm-select>
        <lm-select id="picker-directory" label="Directory" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="picker-capture" label="Capture" value="">
          <option value="">None</option>
          <option value="user">User camera</option>
          <option value="environment">Environment camera</option>
        </lm-select>
        <lm-select id="picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
      </div>
      <p id="picker-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-file-picker
        id="picker-demo"
        label="Attachments"
        name="attachments"
        accept="image/*,.pdf"
        multiple
        max-files="5"
        max-size="5242880"
        max-total-size="10485760"
        help-text="Images or PDFs, up to 5 MB each."
      ></lm-file-picker>
      <lm-file-picker label="Contract" name="contract" accept=".pdf" dropzone="false">
      </lm-file-picker>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const pickerDemo = document.querySelector<LmFilePicker>('#picker-demo');
  const pickerAccept = document.querySelector<LmSelect>('#picker-accept');
  const pickerMultiple = document.querySelector<LmSelect>('#picker-multiple');
  const pickerMaxFiles = document.querySelector<LmSelect>('#picker-max-files');
  const pickerMaxSize = document.querySelector<LmSelect>('#picker-max-size');
  const pickerMaxTotal = document.querySelector<LmSelect>('#picker-max-total');
  const pickerMinSize = document.querySelector<LmSelect>('#picker-min-size');
  const pickerHelp = document.querySelector<LmSelect>('#picker-help');
  const pickerError = document.querySelector<LmSelect>('#picker-error');
  const pickerDropzone = document.querySelector<LmSelect>('#picker-dropzone');
  const pickerDirectory = document.querySelector<LmSelect>('#picker-directory');
  const pickerCapture = document.querySelector<LmSelect>('#picker-capture');
  const pickerState = document.querySelector<LmSelect>('#picker-state');
  const pickerStatus = document.querySelector<HTMLElement>('#picker-status');

  function updatePickerDemo(): void {
    if (!pickerDemo) return;
    const state = pickerState?.value ?? 'normal';
    pickerDemo.accept = pickerAccept?.value || '';
    pickerDemo.multiple = pickerMultiple?.value === 'yes';
    pickerDemo.maxFiles = pickerMaxFiles?.value ? Number(pickerMaxFiles.value) : undefined;
    pickerDemo.maxSize = pickerMaxSize?.value ? Number(pickerMaxSize.value) : undefined;
    pickerDemo.maxTotalSize = pickerMaxTotal?.value ? Number(pickerMaxTotal.value) : undefined;
    pickerDemo.minSize = pickerMinSize?.value ? Number(pickerMinSize.value) : undefined;
    pickerDemo.helpText = pickerHelp?.value === 'none' ? '' : pickerHelp?.value || '';
    pickerDemo.errorMessage = pickerError?.value === 'none' ? '' : pickerError?.value || '';
    pickerDemo.dropzone = pickerDropzone?.value === 'yes';
    pickerDemo.directory = pickerDirectory?.value === 'yes';
    pickerDemo.capture = (pickerCapture?.value ?? '') as LmFilePicker['capture'];
    pickerDemo.required = state === 'required';
    pickerDemo.disabled = state === 'disabled';
    pickerDemo.invalid = state === 'invalid';
    if (pickerStatus) {
      pickerStatus.textContent = `${pickerDemo.accept || 'any file'} · ${
        pickerDemo.multiple ? 'multiple' : 'single'
      } · max ${pickerDemo.maxFiles ?? '∞'} files · ${pickerDemo.maxSize ?? '∞'} bytes each · min ${
        pickerDemo.minSize ?? '0'
      } bytes · ${pickerDemo.helpText ? 'help' : 'no help'} · ${
        pickerDemo.errorMessage || 'no custom error'
      } · ${pickerDemo.dropzone ? 'dropzone' : 'button only'} · ${
        pickerDemo.directory ? 'directory' : 'files'
      } · ${pickerDemo.capture || 'no capture'} · ${state} · ${pickerDemo.files?.length ?? 0} selected`;
    }
  }

  for (const select of [
    pickerAccept,
    pickerMultiple,
    pickerMaxFiles,
    pickerMaxSize,
    pickerMaxTotal,
    pickerMinSize,
    pickerHelp,
    pickerError,
    pickerDropzone,
    pickerDirectory,
    pickerCapture,
    pickerState,
  ]) {
    select?.addEventListener('lm-change', updatePickerDemo);
  }
  updatePickerDemo();

  pickerDemo?.addEventListener('lm-change', () => {
    if (pickerStatus)
      pickerStatus.textContent = `selection changed · ${pickerDemo.files?.length ?? 0} file(s)`;
  });
  pickerDemo?.addEventListener('lm-reject', (event) => {
    const detail = (event as CustomEvent<{ rejected: unknown[] }>).detail;
    if (pickerStatus) pickerStatus.textContent = `rejected ${detail.rejected.length} file(s)`;
  });
}
