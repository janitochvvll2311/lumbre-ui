// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/dropzone';
import '@lumbre-ui/components/select';
import type { LmDropzone, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="dropzone">
      <h2>Dropzone</h2>
      <div class="demo-controls">
        <lm-select id="dropzone-accept" label="Accept" value="image/*,.pdf">
          <option value="">Any payload</option>
          <option value="image/*,.pdf">Images and PDFs</option>
          <option value=".csv">CSV only</option>
        </lm-select>
        <lm-select id="dropzone-multiple" label="Multiple" value="yes">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="dropzone-max-files" label="Max files" value="8">
          <option value="">None</option>
          <option value="1">1</option>
          <option value="8">8</option>
        </lm-select>
        <lm-select id="dropzone-max-size" label="Max size" value="5242880">
          <option value="">None</option>
          <option value="1024">1 KB</option>
          <option value="5242880">5 MB</option>
        </lm-select>
        <lm-select id="dropzone-min-size" label="Min size" value="">
          <option value="">None</option>
          <option value="1">1 byte</option>
          <option value="1024">1 KB</option>
        </lm-select>
        <lm-select id="dropzone-paste" label="Paste" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="dropzone-directories" label="Directories" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="dropzone-max-depth" label="Max depth" value="4">
          <option value="1">1</option>
          <option value="4">4</option>
        </lm-select>
        <lm-select id="dropzone-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="dropzone-label" label="Accessible name" value="Uploads">
          <option value="Uploads">Uploads</option>
          <option value="Paste area">Paste area</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <button id="dropzone-simulate" type="button">Simulate a drop</button>
        <p id="dropzone-status" class="muted"></p>
      </div>
      <lm-dropzone
        id="dropzone-demo"
        label="Uploads"
        multiple
        accept="image/*,.pdf"
        max-files="8"
        max-size="5242880"
      >
        <strong>Drop images or PDFs here</strong>
        <br />
        Files, links and custom payloads are accepted.
      </lm-dropzone>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const dropzoneDemo = document.querySelector<LmDropzone>('#dropzone-demo');
  const dropzoneAccept = document.querySelector<LmSelect>('#dropzone-accept');
  const dropzoneMultiple = document.querySelector<LmSelect>('#dropzone-multiple');
  const dropzoneMaxFiles = document.querySelector<LmSelect>('#dropzone-max-files');
  const dropzoneMaxSize = document.querySelector<LmSelect>('#dropzone-max-size');
  const dropzoneMinSize = document.querySelector<LmSelect>('#dropzone-min-size');
  const dropzonePaste = document.querySelector<LmSelect>('#dropzone-paste');
  const dropzoneDirectories = document.querySelector<LmSelect>('#dropzone-directories');
  const dropzoneMaxDepth = document.querySelector<LmSelect>('#dropzone-max-depth');
  const dropzoneDisabled = document.querySelector<LmSelect>('#dropzone-disabled');
  const dropzoneLabel = document.querySelector<LmSelect>('#dropzone-label');
  const dropzoneStatus = document.querySelector<HTMLElement>('#dropzone-status');

  function updateDropzoneDemo(): void {
    if (!dropzoneDemo) return;
    dropzoneDemo.accept = dropzoneAccept?.value || '';
    dropzoneDemo.multiple = dropzoneMultiple?.value === 'yes';
    dropzoneDemo.maxFiles = dropzoneMaxFiles?.value ? Number(dropzoneMaxFiles.value) : undefined;
    dropzoneDemo.maxSize = dropzoneMaxSize?.value ? Number(dropzoneMaxSize.value) : undefined;
    dropzoneDemo.minSize = dropzoneMinSize?.value ? Number(dropzoneMinSize.value) : undefined;
    dropzoneDemo.paste = dropzonePaste?.value === 'yes';
    dropzoneDemo.directories = dropzoneDirectories?.value === 'yes';
    dropzoneDemo.maxDepth = dropzoneMaxDepth?.value ? Number(dropzoneMaxDepth.value) : undefined;
    dropzoneDemo.disabled = dropzoneDisabled?.value === 'yes';
    dropzoneDemo.label = dropzoneLabel?.value || 'Uploads';
    if (dropzoneStatus) {
      dropzoneStatus.textContent = `${dropzoneDemo.accept || 'any payload'} · ${
        dropzoneDemo.multiple ? 'multiple' : 'single'
      } · max ${dropzoneDemo.maxFiles ?? '∞'} files · ${
        dropzoneDemo.maxSize ?? '∞'
      } bytes · min ${dropzoneDemo.minSize ?? '0'} bytes · ${
        dropzoneDemo.paste ? 'paste on' : 'paste off'
      } · ${
        dropzoneDemo.directories
          ? `directories to depth ${dropzoneDemo.maxDepth ?? 4}`
          : 'no directories'
      } · ${dropzoneDemo.disabled ? 'disabled' : 'enabled'}`;
    }
  }

  for (const select of [
    dropzoneAccept,
    dropzoneMultiple,
    dropzoneMaxFiles,
    dropzoneMaxSize,
    dropzoneMinSize,
    dropzonePaste,
    dropzoneDirectories,
    dropzoneMaxDepth,
    dropzoneDisabled,
    dropzoneLabel,
  ]) {
    select?.addEventListener('lm-change', updateDropzoneDemo);
  }
  updateDropzoneDemo();

  dropzoneDemo?.addEventListener('lm-drop', (event) => {
    const detail = (event as CustomEvent<{ accepted: boolean; files: File[] }>).detail;
    if (dropzoneStatus) {
      dropzoneStatus.textContent = `dropped ${detail.files?.length ?? 0} file(s) · accepted: ${detail.accepted}`;
    }
  });

  document.querySelector('#dropzone-simulate')?.addEventListener('click', () => {
    if (!dropzoneDemo) return;
    const file = new File(['demo'], 'sample.txt', { type: 'text/plain' });
    dropzoneDemo.dispatchEvent(
      new CustomEvent('lm-drop', {
        bubbles: true,
        composed: true,
        detail: { accepted: true, files: [file], rejected: [], payload: {} },
      }),
    );
  });
}
