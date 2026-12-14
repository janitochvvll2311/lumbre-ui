// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/format-phone';
import '@lumbre-ui/components/select';
import type { LmFormatPhone, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="format-phone">
      <h2>Format phone</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Phone</span>
          <lm-format-phone value="+34 600 123 456"></lm-format-phone>
        </div>
        <div class="row">
          <span class="muted">Phone international</span>
          <lm-format-phone value="+34 600 123 456" format="international"></lm-format-phone>
        </div>
        <div class="row">
          <span class="muted">Phone E.164</span>
          <lm-format-phone value="600 123 456" country="ES" format="e164"></lm-format-phone>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-phone">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="phone-format-value" label="Value" value="+34 600 123 456">
          <option value="+34 600 123 456">+34 600 123 456</option>
          <option value="+1 202 555 0173">+1 202 555 0173</option>
          <option value="600 123 456">600 123 456 (national)</option>
          <option value="not a phone">Not a phone</option>
        </lm-select>
        <lm-select id="phone-format-country" label="Default country" value="">
          <option value="">None</option>
          <option value="ES">Spain</option>
          <option value="US">United States</option>
          <option value="FR">France</option>
        </lm-select>
        <lm-select id="phone-format-format" label="Format" value="national">
          <option value="national">National</option>
          <option value="international">International</option>
          <option value="e164">E.164</option>
          <option value="rfc3966">RFC 3966</option>
        </lm-select>
      </div>
      <p id="phone-format-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-format-phone id="phone-format-demo" value="+34 600 123 456"></lm-format-phone>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const phoneFormatDemo = document.querySelector<LmFormatPhone>('#phone-format-demo');
  const phoneFormatValue = document.querySelector<LmSelect>('#phone-format-value');
  const phoneFormatCountry = document.querySelector<LmSelect>('#phone-format-country');
  const phoneFormatFormat = document.querySelector<LmSelect>('#phone-format-format');
  const phoneFormatStatus = document.querySelector<HTMLElement>('#phone-format-status');

  function updatePhoneFormatDemo(): void {
    if (!phoneFormatDemo) return;
    phoneFormatDemo.value = phoneFormatValue?.value || '';
    phoneFormatDemo.country = phoneFormatCountry?.value || '';
    phoneFormatDemo.format = (phoneFormatFormat?.value ?? 'national') as LmFormatPhone['format'];
    if (phoneFormatStatus) {
      phoneFormatStatus.textContent = `${phoneFormatDemo.value} · ${
        phoneFormatDemo.country || 'no default country'
      } · ${phoneFormatDemo.format}`;
    }
  }

  for (const select of [phoneFormatValue, phoneFormatCountry, phoneFormatFormat]) {
    select?.addEventListener('lm-change', updatePhoneFormatDemo);
  }
  updatePhoneFormatDemo();
}
