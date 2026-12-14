// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/phone-input';
import '@lumbre-ui/components/select';
import type { LmPhoneInput, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="phone-input">
      <h2>Phone input</h2>
      <div class="fields">
        <lm-phone-input
          label="Phone"
          name="phone"
          country="ES"
          help-text="National formatting with an E.164 value."
        ></lm-phone-input>
        <lm-phone-input
          label="International phone"
          name="phone-international"
          country="US"
          format="international"
          value="+1 202 555 0173"
        ></lm-phone-input>
        <lm-phone-input label="Required phone" name="phone-required" country="ES" required>
        </lm-phone-input>
        <lm-phone-input
          label="Invalid phone"
          name="phone-invalid"
          country="ES"
          invalid
          error-message="Use a reachable phone number."
        ></lm-phone-input>
        <lm-phone-input
          label="Readonly phone"
          name="phone-readonly"
          country="ES"
          value="+34600123456"
          readonly
        ></lm-phone-input>
        <lm-phone-input
          label="Disabled phone"
          name="phone-disabled"
          country="ES"
          value="+34600123456"
          disabled
        ></lm-phone-input>
      </div>
    </section>

    <section class="section" data-page="phone-input">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="phone-country" label="Country" value="ES">
          <option value="ES">Spain (+34)</option>
          <option value="US">United States (+1)</option>
          <option value="FR">France (+33)</option>
          <option value="DE">Germany (+49)</option>
          <option value="JP">Japan (+81)</option>
          <option value="BR">Brazil (+55)</option>
          <option value="MX">Mexico (+52)</option>
        </lm-select>
        <lm-select id="phone-format" label="Format" value="national">
          <option value="national">National</option>
          <option value="international">International</option>
        </lm-select>
        <lm-select id="phone-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="phone-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="readonly">Read only</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="phone-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="phone-value" label="Value" value="">
          <option value="">Empty</option>
          <option value="+34600123456">+34 600 123 456</option>
          <option value="+12025550173">+1 202 555 0173</option>
        </lm-select>
        <lm-select id="phone-help" label="Help text" value="Include the country code.">
          <option value="Include the country code.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="phone-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="600 123 456">600 123 456</option>
        </lm-select>
        <lm-select id="phone-autocomplete" label="Autocomplete" value="tel">
          <option value="tel">tel</option>
          <option value="off">off</option>
        </lm-select>
        <lm-select id="phone-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Use a valid phone number.">Custom error</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-phone-input id="phone-demo" label="Phone" name="phone" country="ES"></lm-phone-input>
      </div>
      <p id="phone-status" class="muted"></p>
      <p class="muted">
        Open the country trigger to check the virtualized single-line list and typeahead. Type a
        national number, then blur or press Enter to normalize it to E.164.
      </p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const phoneDemo = document.querySelector<LmPhoneInput>('#phone-demo');
  const phoneCountry = document.querySelector<LmSelect>('#phone-country');
  const phoneFormat = document.querySelector<LmSelect>('#phone-format');
  const phoneSize = document.querySelector<LmSelect>('#phone-size');
  const phoneState = document.querySelector<LmSelect>('#phone-state');
  const phoneRequired = document.querySelector<LmSelect>('#phone-required');
  const phoneValue = document.querySelector<LmSelect>('#phone-value');
  const phoneHelp = document.querySelector<LmSelect>('#phone-help');
  const phonePlaceholder = document.querySelector<LmSelect>('#phone-placeholder');
  const phoneAutocomplete = document.querySelector<LmSelect>('#phone-autocomplete');
  const phoneError = document.querySelector<LmSelect>('#phone-error');
  const phoneStatus = document.querySelector<HTMLElement>('#phone-status');

  function updatePhoneDemo(): void {
    if (!phoneDemo) return;
    const state = phoneState?.value ?? 'normal';
    phoneDemo.country = phoneCountry?.value || 'ES';
    phoneDemo.format = (phoneFormat?.value ?? 'national') as LmPhoneInput['format'];
    phoneDemo.size = (phoneSize?.value ?? 'md') as LmPhoneInput['size'];
    phoneDemo.disabled = state === 'disabled';
    phoneDemo.readonly = state === 'readonly';
    phoneDemo.invalid = state === 'invalid';
    phoneDemo.required = phoneRequired?.value === 'yes';
    phoneDemo.helpText = phoneHelp?.value === 'none' ? '' : phoneHelp?.value || '';
    phoneDemo.placeholder = phonePlaceholder?.value || '';
    phoneDemo.autocomplete = phoneAutocomplete?.value || 'tel';
    phoneDemo.errorMessage = phoneError?.value === 'none' ? '' : phoneError?.value || '';
    if (phoneStatus) {
      phoneStatus.textContent = `${phoneDemo.country} · ${phoneDemo.format} · ${phoneDemo.size} · ${state} · ${
        phoneDemo.required ? 'required' : 'optional'
      } · ${phoneDemo.helpText ? 'help' : 'no help'} · autocomplete ${
        phoneDemo.autocomplete || 'none'
      } · ${phoneDemo.value || 'no value'}`;
    }
  }

  for (const select of [
    phoneCountry,
    phoneFormat,
    phoneSize,
    phoneState,
    phoneRequired,
    phoneHelp,
    phonePlaceholder,
    phoneAutocomplete,
    phoneError,
  ]) {
    select?.addEventListener('lm-change', updatePhoneDemo);
  }
  updatePhoneDemo();

  phoneValue?.addEventListener('lm-change', () => {
    if (phoneDemo) phoneDemo.value = phoneValue.value;
  });
  if (phoneDemo) phoneDemo.value = phoneValue?.value ?? '';

  phoneDemo?.addEventListener('lm-change', (event) => {
    if (phoneStatus) {
      const detail = (event as CustomEvent<{ value: string; valid: boolean }>).detail;
      phoneStatus.textContent = `E.164: ${detail.value || '—'} · ${detail.valid ? 'valid' : 'invalid'}`;
    }
  });
}
