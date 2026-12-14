// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/checkbox';
import '@lumbre-ui/components/select';
import type { LmCheckbox, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="checkbox">
      <h2>Checkbox</h2>
      <div class="fields">
        <lm-checkbox label="Subscribe to updates"></lm-checkbox>
        <lm-checkbox
          label="Subscribe"
          help-text="One email per week."
          checked
        ></lm-checkbox>
        <lm-checkbox label="Accept terms" required></lm-checkbox>
        <lm-checkbox
          label="Accept terms"
          invalid
          error-message="You must accept the terms."
        ></lm-checkbox>
        <lm-checkbox label="Select all" indeterminate></lm-checkbox>
      </div>
    </section>

    <section class="section" data-page="checkbox">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="checkbox-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="checkbox-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="indeterminate">Indeterminate</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="checkbox-checked" label="Checked" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="checkbox-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="checkbox-help" label="Help text" value="One email per week.">
          <option value="One email per week.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="checkbox-value" label="Value" value="on">
          <option value="on">on</option>
          <option value="subscribed">subscribed</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-checkbox id="checkbox-demo" label="Subscribe" name="newsletter"></lm-checkbox>
      </div>
      <p id="checkbox-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const checkboxDemo = document.querySelector<LmCheckbox>('#checkbox-demo');
  const checkboxSize = document.querySelector<LmSelect>('#checkbox-size');
  const checkboxState = document.querySelector<LmSelect>('#checkbox-state');
  const checkboxChecked = document.querySelector<LmSelect>('#checkbox-checked');
  const checkboxRequired = document.querySelector<LmSelect>('#checkbox-required');
  const checkboxHelp = document.querySelector<LmSelect>('#checkbox-help');
  const checkboxValue = document.querySelector<LmSelect>('#checkbox-value');
  const checkboxStatus = document.querySelector<HTMLElement>('#checkbox-status');

  function updateCheckboxDemo(): void {
    if (!checkboxDemo) return;
    const state = checkboxState?.value ?? 'normal';
    checkboxDemo.size = (checkboxSize?.value ?? 'md') as LmCheckbox['size'];
    checkboxDemo.disabled = state === 'disabled';
    checkboxDemo.indeterminate = state === 'indeterminate';
    checkboxDemo.invalid = state === 'invalid';
    checkboxDemo.checked = checkboxChecked?.value === 'yes';
    checkboxDemo.required = checkboxRequired?.value === 'yes';
    checkboxDemo.helpText = checkboxHelp?.value === 'none' ? '' : checkboxHelp?.value || '';
    checkboxDemo.value = checkboxValue?.value || 'on';
    if (checkboxStatus) {
      checkboxStatus.textContent = `${checkboxDemo.size} · ${state} · ${
        checkboxDemo.checked ? 'checked' : 'unchecked'
      } · ${checkboxDemo.required ? 'required' : 'optional'} · value ${checkboxDemo.value} · ${
        checkboxDemo.helpText ? 'help' : 'no help'
      }`;
    }
  }

  for (const select of [
    checkboxSize,
    checkboxState,
    checkboxChecked,
    checkboxRequired,
    checkboxHelp,
    checkboxValue,
  ]) {
    select?.addEventListener('lm-change', updateCheckboxDemo);
  }
  updateCheckboxDemo();

  checkboxDemo?.addEventListener('lm-change', (event) => {
    if (checkboxStatus) {
      checkboxStatus.textContent = `checked: ${(event as CustomEvent<{ checked: boolean }>).detail.checked}`;
    }
  });
}
