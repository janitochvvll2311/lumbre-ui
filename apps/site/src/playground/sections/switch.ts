// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/switch';
import type { LmSelect, LmSwitch } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="switch">
      <h2>Switch</h2>
      <div class="fields">
        <lm-switch label="Notifications"></lm-switch>
        <lm-switch
          label="Notifications"
          help-text="You can change this later."
          checked
        ></lm-switch>
        <lm-switch label="Enable notifications" required></lm-switch>
        <lm-switch
          label="Enable notifications"
          invalid
          error-message="Enable notifications to continue."
        ></lm-switch>
      </div>
    </section>

    <section class="section" data-page="switch">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="switch-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="switch-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="switch-checked" label="Checked" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="switch-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="switch-help" label="Help text" value="You can change this later.">
          <option value="You can change this later.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="switch-value" label="Value" value="on">
          <option value="on">on</option>
          <option value="enabled">enabled</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-switch id="switch-demo" label="Notifications" name="notifications"></lm-switch>
      </div>
      <p id="switch-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const switchDemo = document.querySelector<LmSwitch>('#switch-demo');
  const switchSize = document.querySelector<LmSelect>('#switch-size');
  const switchState = document.querySelector<LmSelect>('#switch-state');
  const switchChecked = document.querySelector<LmSelect>('#switch-checked');
  const switchRequired = document.querySelector<LmSelect>('#switch-required');
  const switchHelp = document.querySelector<LmSelect>('#switch-help');
  const switchValue = document.querySelector<LmSelect>('#switch-value');
  const switchStatus = document.querySelector<HTMLElement>('#switch-status');

  function updateSwitchDemo(): void {
    if (!switchDemo) return;
    const state = switchState?.value ?? 'normal';
    switchDemo.size = (switchSize?.value ?? 'md') as LmSwitch['size'];
    switchDemo.disabled = state === 'disabled';
    switchDemo.invalid = state === 'invalid';
    switchDemo.checked = switchChecked?.value === 'yes';
    switchDemo.required = switchRequired?.value === 'yes';
    switchDemo.helpText = switchHelp?.value === 'none' ? '' : switchHelp?.value || '';
    switchDemo.value = switchValue?.value || 'on';
    if (switchStatus) {
      switchStatus.textContent = `${switchDemo.size} · ${state} · ${
        switchDemo.checked ? 'on' : 'off'
      } · ${switchDemo.required ? 'required' : 'optional'} · value ${switchDemo.value} · ${
        switchDemo.helpText ? 'help' : 'no help'
      }`;
    }
  }

  for (const select of [
    switchSize,
    switchState,
    switchChecked,
    switchRequired,
    switchHelp,
    switchValue,
  ]) {
    select?.addEventListener('lm-change', updateSwitchDemo);
  }
  updateSwitchDemo();

  switchDemo?.addEventListener('lm-change', (event) => {
    if (switchStatus) {
      switchStatus.textContent = `on: ${(event as CustomEvent<{ checked: boolean }>).detail.checked}`;
    }
  });
}
