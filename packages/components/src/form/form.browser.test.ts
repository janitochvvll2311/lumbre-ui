import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../input/input.js';
import '../button/button.js';
import './form.js';
import type { LmForm } from './form.js';
import type { LmInput } from '../input/input.js';
import type { LmButton } from '../button/button.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-form in the browser', () => {
  it('has no axe violations with form-associated controls', async () => {
    const form = document.createElement('lm-form') as LmForm;
    const input = document.createElement('lm-input') as LmInput;
    input.label = 'Email';
    input.name = 'email';
    const button = document.createElement('lm-button') as LmButton;
    button.type = 'submit';
    button.textContent = 'Save';
    form.append(input, button);
    const main = document.createElement('main');
    main.append(form);
    document.body.append(main);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await input.updateComplete;
    await button.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await form.updateComplete;
      await expectAxeClean();
    }
  });

  it('submits and resets its native form', async () => {
    const form = document.createElement('lm-form') as LmForm;
    const input = document.createElement('input');
    input.name = 'email';
    input.setAttribute('value', 'ada@example.com');
    const button = document.createElement('button');
    button.type = 'submit';
    button.textContent = 'Save';
    form.append(input, button);
    const main = document.createElement('main');
    main.append(form);
    document.body.append(main);
    await new Promise((resolve) => setTimeout(resolve, 0));

    let submitted = 0;
    form.form?.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted += 1;
    });
    button.click();
    expect(submitted).toBe(1);

    input.value = 'changed@example.com';
    form.reset();
    expect(input.value).toBe('ada@example.com');
  });

  it('supports RTL contexts and localized control validation', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    const form = document.createElement('lm-form') as LmForm;
    const input = document.createElement('lm-input') as LmInput;
    input.label = 'Correo';
    input.name = 'email';
    input.required = true;
    form.append(input);
    const main = document.createElement('main');
    main.append(form);
    document.body.append(main);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await input.updateComplete;

    expect(form.matches(':dir(rtl)')).toBe(true);
    expect(form.form?.contains(input)).toBe(true);
    expect(form.checkValidity()).toBe(false);
    input.reportValidity();
    await input.updateComplete;
    expect(input.shadowRoot?.querySelector('.help.error')?.textContent).toContain(
      'Completa este campo.',
    );
    await expectAxeClean();

    await configureLumbreLocalization({ locale: 'en' });
  });
});
