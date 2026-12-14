// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/textarea';
import type { LmSelect, LmTextarea } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="textarea">
      <h2>Textarea</h2>
      <div class="fields">
        <lm-textarea label="Notes" name="notes"></lm-textarea>
        <lm-textarea
          label="Notes"
          name="notes-help"
          help-text="Markdown is supported."
          rows="5"
        ></lm-textarea>
        <lm-textarea label="Required" name="notes-required" required></lm-textarea>
        <lm-textarea
          label="Notes"
          name="notes-invalid"
          invalid
          error-message="Add at least one line."
        ></lm-textarea>
      </div>
    </section>

    <section class="section" data-page="textarea">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="textarea-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="textarea-resize" label="Resize" value="vertical">
          <option value="none">None</option>
          <option value="vertical">Vertical</option>
          <option value="horizontal">Horizontal</option>
          <option value="both">Both</option>
        </lm-select>
        <lm-select id="textarea-rows" label="Rows" value="3">
          <option value="2">2 rows</option>
          <option value="3">3 rows</option>
          <option value="6">6 rows</option>
        </lm-select>
        <lm-select id="textarea-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="readonly">Read only</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="textarea-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="textarea-help" label="Help text" value="Markdown is supported.">
          <option value="Markdown is supported.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="textarea-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Write a note…">Write a note…</option>
        </lm-select>
        <lm-select id="textarea-autocomplete" label="Autocomplete" value="">
          <option value="">None</option>
          <option value="off">off</option>
        </lm-select>
        <lm-select id="textarea-length" label="Length" value="none">
          <option value="none">None</option>
          <option value="3-20">3–20</option>
          <option value="5-10">5–10</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-textarea id="textarea-demo" label="Notes" name="notes"></lm-textarea>
      </div>
      <p id="textarea-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const textareaDemo = document.querySelector<LmTextarea>('#textarea-demo');
  const textareaSize = document.querySelector<LmSelect>('#textarea-size');
  const textareaResize = document.querySelector<LmSelect>('#textarea-resize');
  const textareaRows = document.querySelector<LmSelect>('#textarea-rows');
  const textareaState = document.querySelector<LmSelect>('#textarea-state');
  const textareaRequired = document.querySelector<LmSelect>('#textarea-required');
  const textareaHelp = document.querySelector<LmSelect>('#textarea-help');
  const textareaPlaceholder = document.querySelector<LmSelect>('#textarea-placeholder');
  const textareaAutocomplete = document.querySelector<LmSelect>('#textarea-autocomplete');
  const textareaLength = document.querySelector<LmSelect>('#textarea-length');
  const textareaStatus = document.querySelector<HTMLElement>('#textarea-status');

  function updateTextareaDemo(): void {
    if (!textareaDemo) return;
    const state = textareaState?.value ?? 'normal';
    textareaDemo.size = (textareaSize?.value ?? 'md') as LmTextarea['size'];
    textareaDemo.resize = (textareaResize?.value ?? 'vertical') as LmTextarea['resize'];
    textareaDemo.rows = Number(textareaRows?.value || 3);
    textareaDemo.disabled = state === 'disabled';
    textareaDemo.readonly = state === 'readonly';
    textareaDemo.invalid = state === 'invalid';
    textareaDemo.required = textareaRequired?.value === 'yes';
    textareaDemo.helpText = textareaHelp?.value === 'none' ? '' : textareaHelp?.value || '';
    textareaDemo.placeholder = textareaPlaceholder?.value || '';
    textareaDemo.autocomplete = textareaAutocomplete?.value || '';
    const length = (textareaLength?.value ?? 'none').split('-');
    textareaDemo.minlength = length.length === 2 ? Number(length[0]) : undefined;
    textareaDemo.maxlength = length.length === 2 ? Number(length[1]) : undefined;
    if (textareaStatus) {
      textareaStatus.textContent = `${textareaDemo.size} · resize ${textareaDemo.resize} · ${
        textareaDemo.rows
      } rows · ${state} · ${textareaDemo.required ? 'required' : 'optional'} · autocomplete ${
        textareaDemo.autocomplete || 'none'
      } · length ${
        textareaDemo.minlength !== undefined || textareaDemo.maxlength !== undefined
          ? `${textareaDemo.minlength ?? '—'}–${textareaDemo.maxlength ?? '—'}`
          : 'none'
      }`;
    }
  }

  for (const select of [
    textareaSize,
    textareaResize,
    textareaRows,
    textareaState,
    textareaRequired,
    textareaHelp,
    textareaPlaceholder,
    textareaAutocomplete,
    textareaLength,
  ]) {
    select?.addEventListener('lm-change', updateTextareaDemo);
  }
  updateTextareaDemo();

  textareaDemo?.addEventListener('lm-change', (event) => {
    if (textareaStatus) {
      textareaStatus.textContent = `committed ${(event as CustomEvent<{ value: string }>).detail.value.length} characters`;
    }
  });
}
