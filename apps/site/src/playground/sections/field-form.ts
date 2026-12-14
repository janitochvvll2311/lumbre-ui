// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/field';
import '@lumbre-ui/components/form';
import '@lumbre-ui/components/input';
import '@lumbre-ui/components/select';
import type { LmField, LmForm, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="field-form">
      <h2>Field &amp; form</h2>
      <lm-form class="fields">
        <lm-field label="Nickname" help-text="Visible to your team." required>
          <input name="nickname" placeholder="ada" aria-label="Nickname" />
        </lm-field>
        <lm-field label="Invalid example" invalid error-message="This value is not allowed.">
          <input name="invalid-field" value="blocked" aria-label="Invalid example" />
        </lm-field>
        <lm-input label="Email" name="form-email" type="email"></lm-input>
        <div class="row">
          <lm-button type="submit" size="sm">Submit</lm-button>
          <lm-button type="reset" variant="ghost" size="sm">Reset</lm-button>
        </div>
      </lm-form>
    </section>

    <section class="section" data-page="field-form">
      <h2>Configuration · Field</h2>
      <div class="demo-controls">
        <lm-select id="field-label" label="Label" value="Email">
          <option value="Email">Email</option>
          <option value="Company">Company</option>
        </lm-select>
        <lm-select id="field-help" label="Help text" value="We never share it.">
          <option value="We never share it.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="field-error" label="Error message" value="Enter a valid email.">
          <option value="Enter a valid email.">Error message</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="field-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="field-invalid" label="Invalid" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="field-inline" label="Inline label" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-field id="field-demo" label="Email" help-text="We never share it." required>
          <input type="email" name="email-field" aria-label="Email" />
        </lm-field>
      </div>
      <p id="field-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Configuration · Form</h2>
      <div class="demo-controls">
        <lm-select id="form-novalidate" label="Novalidate" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="form-method" label="Method" value="">
          <option value="">Default (GET)</option>
          <option value="post">POST</option>
        </lm-select>
        <lm-select id="form-action" label="Action" value="">
          <option value="">None</option>
          <option value="/save">/save</option>
        </lm-select>
      </div>
      <lm-form id="form-demo" class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-field label="Nickname" help-text="Required for the submit test.">
          <input id="form-nickname" name="nickname" required value="ada" aria-label="Nickname" />
        </lm-field>
        <div class="row">
          <button type="submit">Submit</button>
          <button type="reset">Reset</button>
          <button id="form-validity" type="button">Report validity</button>
        </div>
      </lm-form>
      <p id="form-status" class="muted">Submit is prevented so the page stays in place.</p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const fieldDemo = document.querySelector<LmField>('#field-demo');
  const fieldLabel = document.querySelector<LmSelect>('#field-label');
  const fieldHelp = document.querySelector<LmSelect>('#field-help');
  const fieldError = document.querySelector<LmSelect>('#field-error');
  const fieldRequired = document.querySelector<LmSelect>('#field-required');
  const fieldInvalid = document.querySelector<LmSelect>('#field-invalid');
  const fieldInline = document.querySelector<LmSelect>('#field-inline');
  const fieldStatus = document.querySelector<HTMLElement>('#field-status');

  function updateFieldDemo(): void {
    if (!fieldDemo) return;
    fieldDemo.label = fieldLabel?.value || 'Email';
    fieldDemo.helpText = fieldHelp?.value === 'none' ? '' : fieldHelp?.value || '';
    fieldDemo.errorMessage = fieldError?.value === 'none' ? '' : fieldError?.value || '';
    fieldDemo.required = fieldRequired?.value === 'yes';
    fieldDemo.invalid = fieldInvalid?.value === 'yes';
    fieldDemo.inline = fieldInline?.value === 'yes';
    if (fieldStatus) {
      fieldStatus.textContent = `${fieldDemo.label} · ${fieldDemo.inline ? 'inline' : 'stacked'} · ${
        fieldDemo.required ? 'required' : 'optional'
      } · ${fieldDemo.invalid ? 'invalid' : 'valid'} · ${
        fieldDemo.helpText ? 'help' : 'no help'
      } · ${fieldDemo.errorMessage ? 'error message' : 'no error message'}`;
    }
  }

  for (const select of [
    fieldLabel,
    fieldHelp,
    fieldError,
    fieldRequired,
    fieldInvalid,
    fieldInline,
  ]) {
    select?.addEventListener('lm-change', updateFieldDemo);
  }
  updateFieldDemo();

  const formDemo = document.querySelector<LmForm>('#form-demo');
  const formNovalidate = document.querySelector<LmSelect>('#form-novalidate');
  const formMethod = document.querySelector<LmSelect>('#form-method');
  const formAction = document.querySelector<LmSelect>('#form-action');
  const formStatus = document.querySelector<HTMLElement>('#form-status');

  function updateFormDemo(): void {
    if (!formDemo) return;
    formDemo.noValidate = formNovalidate?.value === 'yes';
    if (formMethod?.value) formDemo.setAttribute('method', formMethod.value);
    else formDemo.removeAttribute('method');
    if (formAction?.value === '/save') formDemo.setAttribute('action', '/save');
    else formDemo.removeAttribute('action');
    if (formStatus) {
      formStatus.textContent = `${formDemo.noValidate ? 'novalidate' : 'validated'} · ${
        formDemo.getAttribute('method') ?? 'GET'
      } · action ${formDemo.getAttribute('action') ?? 'none'} · submit is prevented so the page stays in place.`;
    }
  }

  for (const select of [formNovalidate, formMethod, formAction]) {
    select?.addEventListener('lm-change', updateFormDemo);
  }
  updateFormDemo();

  formDemo?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!formStatus) return;
    const data = new FormData(formDemo.form ?? undefined);
    formStatus.textContent = `submit · nickname=${data.get('nickname')}`;
  });
  formDemo?.addEventListener('reset', () => {
    if (formStatus) formStatus.textContent = 'reset · nickname restored';
  });
  document.querySelector('#form-validity')?.addEventListener('click', () => {
    if (!formDemo || !formStatus) return;
    formStatus.textContent = `reportValidity · ${formDemo.reportValidity() ? 'valid' : 'invalid'}`;
  });
}
