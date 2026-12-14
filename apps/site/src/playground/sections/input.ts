// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/icon';
import '@lumbre-ui/components/input';
import '@lumbre-ui/components/select';
import type { LmInput, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="input">
      <h2>Input</h2>
      <div class="fields">
        <lm-input label="Email" name="email" type="email" placeholder="you@example.com"></lm-input>
        <lm-input
          label="Email"
          name="email-help"
          type="email"
          help-text="We never share your email."
        ></lm-input>
        <lm-input label="Company" name="company" required></lm-input>
        <lm-input
          label="Email"
          name="email-invalid"
          type="email"
          invalid
          error-message="Use a company address."
        ></lm-input>
        <lm-input label="Search" name="search" type="search" size="sm">
          <lm-icon slot="prefix" name="search"></lm-icon>
        </lm-input>
      </div>
    </section>

    <section class="section" data-page="input">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="input-type" label="Type" value="email">
          <option value="text">Text</option>
          <option value="email">Email</option>
          <option value="password">Password</option>
          <option value="search">Search</option>
          <option value="tel">Tel</option>
          <option value="url">URL</option>
          <option value="number">Number</option>
        </lm-select>
        <lm-select id="input-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="input-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="readonly">Read only</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="input-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="input-help" label="Help text" value="We never share it.">
          <option value="We never share it.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="input-placeholder" label="Placeholder" value="you@example.com">
          <option value="you@example.com">you@example.com</option>
          <option value="Type a value">Type a value</option>
        </lm-select>
        <lm-select id="input-value" label="Value" value="">
          <option value="">Empty</option>
          <option value="Ada Lovelace">Ada Lovelace</option>
          <option value="42">42</option>
          <option value="not-an-email">not-an-email</option>
        </lm-select>
        <lm-select id="input-autocomplete" label="Autocomplete" value="">
          <option value="">None</option>
          <option value="email">email</option>
          <option value="off">off</option>
        </lm-select>
        <lm-select id="input-inputmode" label="Input mode" value="">
          <option value="">None</option>
          <option value="email">email</option>
          <option value="numeric">numeric</option>
          <option value="tel">tel</option>
        </lm-select>
        <lm-select id="input-pattern" label="Pattern" value="">
          <option value="">None</option>
          <option value="[A-Za-z]+">Letters</option>
          <option value="[0-9]+">Digits</option>
        </lm-select>
        <lm-select id="input-numeric" label="Numeric constraints" value="none">
          <option value="none">None</option>
          <option value="0-10-1">0–10, step 1</option>
          <option value="1-5-0.5">1–5, step 0.5</option>
        </lm-select>
        <lm-select id="input-length" label="Length" value="none">
          <option value="none">None</option>
          <option value="3-20">3–20</option>
          <option value="5-10">5–10</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-input id="input-demo" label="Email" name="email" type="email"></lm-input>
      </div>
      <p id="input-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const inputDemo = document.querySelector<LmInput>('#input-demo');
  const inputType = document.querySelector<LmSelect>('#input-type');
  const inputSize = document.querySelector<LmSelect>('#input-size');
  const inputState = document.querySelector<LmSelect>('#input-state');
  const inputRequired = document.querySelector<LmSelect>('#input-required');
  const inputHelp = document.querySelector<LmSelect>('#input-help');
  const inputPlaceholder = document.querySelector<LmSelect>('#input-placeholder');
  const inputValue = document.querySelector<LmSelect>('#input-value');
  const inputAutocomplete = document.querySelector<LmSelect>('#input-autocomplete');
  const inputInputmode = document.querySelector<LmSelect>('#input-inputmode');
  const inputPattern = document.querySelector<LmSelect>('#input-pattern');
  const inputNumeric = document.querySelector<LmSelect>('#input-numeric');
  const inputLength = document.querySelector<LmSelect>('#input-length');
  const inputStatus = document.querySelector<HTMLElement>('#input-status');

  function updateInputDemo(): void {
    if (!inputDemo) return;
    const state = inputState?.value ?? 'normal';
    inputDemo.type = (inputType?.value ?? 'text') as LmInput['type'];
    inputDemo.size = (inputSize?.value ?? 'md') as LmInput['size'];
    inputDemo.disabled = state === 'disabled';
    inputDemo.readonly = state === 'readonly';
    inputDemo.invalid = state === 'invalid';
    inputDemo.required = inputRequired?.value === 'yes';
    inputDemo.helpText = inputHelp?.value === 'none' ? '' : inputHelp?.value || '';
    inputDemo.placeholder = inputPlaceholder?.value || '';
    inputDemo.autocomplete = inputAutocomplete?.value || '';
    inputDemo.inputmode = inputInputmode?.value || '';
    inputDemo.pattern = inputPattern?.value || '';
    const numeric = (inputNumeric?.value ?? 'none').split('-');
    inputDemo.min = numeric.length === 3 ? numeric[0]! : '';
    inputDemo.max = numeric.length === 3 ? numeric[1]! : '';
    inputDemo.step = numeric.length === 3 ? numeric[2]! : '';
    const length = (inputLength?.value ?? 'none').split('-');
    inputDemo.minlength = length.length === 2 ? Number(length[0]) : undefined;
    inputDemo.maxlength = length.length === 2 ? Number(length[1]) : undefined;
    if (inputStatus) {
      inputStatus.textContent = `${inputDemo.type} · ${inputDemo.size} · ${state} · ${
        inputDemo.required ? 'required' : 'optional'
      } · autocomplete ${inputDemo.autocomplete || 'none'} · inputmode ${
        inputDemo.inputmode || 'none'
      } · pattern ${inputDemo.pattern || 'none'} · min/max/step ${
        inputDemo.min || inputDemo.max || inputDemo.step
          ? `${inputDemo.min || '—'}/${inputDemo.max || '—'}/${inputDemo.step || '—'}`
          : 'none'
      } · length ${
        inputDemo.minlength !== undefined || inputDemo.maxlength !== undefined
          ? `${inputDemo.minlength ?? '—'}–${inputDemo.maxlength ?? '—'}`
          : 'none'
      }`;
    }
  }

  for (const select of [
    inputType,
    inputSize,
    inputState,
    inputRequired,
    inputHelp,
    inputPlaceholder,
    inputAutocomplete,
    inputInputmode,
    inputPattern,
    inputNumeric,
    inputLength,
  ]) {
    select?.addEventListener('lm-change', updateInputDemo);
  }
  updateInputDemo();

  inputValue?.addEventListener('lm-change', () => {
    if (inputDemo) inputDemo.value = inputValue.value;
  });
  if (inputDemo) inputDemo.value = inputValue?.value ?? '';

  inputDemo?.addEventListener('lm-change', (event) => {
    if (inputStatus) {
      inputStatus.textContent = `committed value: ${(event as CustomEvent<{ value: string }>).detail.value}`;
    }
  });
}
