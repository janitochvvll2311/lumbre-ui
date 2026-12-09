import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './combobox.js';
import type { LmCombobox } from './combobox.js';

function createCombobox(): LmCombobox {
  const main = document.createElement('main');
  const combobox = document.createElement('lm-combobox') as LmCombobox;
  combobox.label = 'Country';
  combobox.helpText = 'Used for shipping.';
  combobox.innerHTML = `
    <option value="es">Spain</option>
    <option value="fr">France</option>
    <option value="pt" disabled>Portugal</option>
  `;
  main.append(combobox);
  document.body.append(main);
  return combobox;
}

function inputOf(combobox: LmCombobox): HTMLInputElement {
  const input = combobox.shadowRoot?.querySelector<HTMLInputElement>('.input');
  if (!input) throw new Error('Missing input');
  return input;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-combobox in the browser', () => {
  it('has no axe violations when closed and open', async () => {
    const combobox = createCombobox();
    await combobox.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await combobox.updateComplete;
      await expectAxeClean();
    }

    inputOf(combobox).focus();
    await combobox.updateComplete;
    await expectAxeClean();
  });

  it('submits the value and validates required', async () => {
    const form = document.createElement('form');
    const combobox = document.createElement('lm-combobox') as LmCombobox;
    combobox.label = 'Country';
    combobox.name = 'country';
    combobox.required = true;
    combobox.innerHTML = `
      <option value="es">Spain</option>
      <option value="fr">France</option>
    `;
    form.append(combobox);
    document.body.append(form);
    await combobox.updateComplete;

    expect(form.checkValidity()).toBe(false);

    combobox.focus();
    await combobox.updateComplete;
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await combobox.updateComplete;

    expect(combobox.value).toBe('fr');
    expect(new FormData(form).get('country')).toBe('fr');
    expect(form.checkValidity()).toBe(true);
  });
});
