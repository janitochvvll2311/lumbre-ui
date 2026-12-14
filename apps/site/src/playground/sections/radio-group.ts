// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/radio-group';
import '@lumbre-ui/components/select';
import type { LmRadioGroup, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="radio-group">
      <h2>Radio group</h2>
      <div class="fields">
        <lm-radio-group label="Plan" name="plan">
          <lm-radio value="free">Free</lm-radio>
          <lm-radio value="pro">Pro</lm-radio>
          <lm-radio value="team">Team</lm-radio>
        </lm-radio-group>
        <lm-radio-group
          label="Billing"
          name="billing"
          orientation="horizontal"
          help-text="You can change this later."
        >
          <lm-radio value="monthly">Monthly</lm-radio>
          <lm-radio value="yearly">Yearly</lm-radio>
        </lm-radio-group>
        <lm-radio-group label="Required plan" name="plan-required" required>
          <lm-radio value="free">Free</lm-radio>
          <lm-radio value="pro">Pro</lm-radio>
        </lm-radio-group>
        <lm-radio-group
          label="Plan"
          name="plan-invalid"
          invalid
          error-message="Select a plan to continue."
        >
          <lm-radio value="free">Free</lm-radio>
          <lm-radio value="pro">Pro</lm-radio>
        </lm-radio-group>
      </div>
    </section>

    <section class="section" data-page="radio-group">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="radio-orientation" label="Orientation" value="vertical">
          <option value="vertical">Vertical</option>
          <option value="horizontal">Horizontal</option>
        </lm-select>
        <lm-select id="radio-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="radio-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="radio-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="radio-value" label="Value" value="free">
          <option value="">None</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
        </lm-select>
        <lm-select id="radio-help" label="Help text" value="You can change this later.">
          <option value="You can change this later.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="radio-disabled-option" label="Disabled option" value="">
          <option value="">None</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
        </lm-select>
        <lm-select id="radio-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Select a plan to continue.">Custom error</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-radio-group id="radio-demo" label="Plan" name="plan">
          <lm-radio value="free">Free</lm-radio>
          <lm-radio value="pro">Pro</lm-radio>
          <lm-radio value="team">Team</lm-radio>
        </lm-radio-group>
      </div>
      <p id="radio-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const radioDemo = document.querySelector<LmRadioGroup>('#radio-demo');
  const radioOrientation = document.querySelector<LmSelect>('#radio-orientation');
  const radioSize = document.querySelector<LmSelect>('#radio-size');
  const radioState = document.querySelector<LmSelect>('#radio-state');
  const radioRequired = document.querySelector<LmSelect>('#radio-required');
  const radioValue = document.querySelector<LmSelect>('#radio-value');
  const radioHelp = document.querySelector<LmSelect>('#radio-help');
  const radioDisabledOption = document.querySelector<LmSelect>('#radio-disabled-option');
  const radioError = document.querySelector<LmSelect>('#radio-error');
  const radioStatus = document.querySelector<HTMLElement>('#radio-status');

  function updateRadioDemo(): void {
    if (!radioDemo) return;
    const state = radioState?.value ?? 'normal';
    radioDemo.orientation = (radioOrientation?.value ?? 'vertical') as LmRadioGroup['orientation'];
    radioDemo.size = (radioSize?.value ?? 'md') as LmRadioGroup['size'];
    radioDemo.disabled = state === 'disabled';
    radioDemo.invalid = state === 'invalid';
    radioDemo.required = radioRequired?.value === 'yes';
    radioDemo.value = radioValue?.value || '';
    radioDemo.helpText = radioHelp?.value === 'none' ? '' : radioHelp?.value || '';
    radioDemo.errorMessage = radioError?.value === 'none' ? '' : radioError?.value || '';
    for (const radio of radioDemo.querySelectorAll<
      HTMLElement & { value: string; disabled: boolean }
    >(':scope > lm-radio')) {
      radio.disabled = radio.value === radioDisabledOption?.value;
    }
    if (radioStatus) {
      radioStatus.textContent = `${radioDemo.orientation} · ${radioDemo.size} · ${state} · value ${
        radioDemo.value || 'none'
      } · ${radioDemo.required ? 'required' : 'optional'} · ${
        radioDisabledOption?.value ? `${radioDisabledOption.value} disabled` : 'no disabled option'
      } · ${radioDemo.errorMessage || 'no custom error'}`;
    }
  }

  for (const select of [
    radioOrientation,
    radioSize,
    radioState,
    radioRequired,
    radioValue,
    radioHelp,
    radioDisabledOption,
    radioError,
  ]) {
    select?.addEventListener('lm-change', updateRadioDemo);
  }
  updateRadioDemo();

  radioDemo?.addEventListener('lm-change', (event) => {
    if (radioStatus) {
      radioStatus.textContent = `selected: ${(event as CustomEvent<{ value: string }>).detail.value || 'none'}`;
    }
  });
}
