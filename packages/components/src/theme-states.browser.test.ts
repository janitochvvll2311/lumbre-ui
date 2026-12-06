import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './button/button.js';
import './checkbox/checkbox.js';
import './option/option.js';
import './dropdown/dropdown.js';
import './select/select.js';
import './slider/slider.js';
import './switch/switch.js';
import './tooltip/tooltip.js';
import type { LmDropdown } from './dropdown/dropdown.js';
import type { LmOption } from './option/option.js';
import type { LmSelect } from './select/select.js';
import type { LmTooltip } from './tooltip/tooltip.js';

function probe(property: 'color' | 'background-color', token: string): string {
  const element = document.createElement('div');
  element.style.setProperty(property, `var(${token})`);
  document.body.append(element);
  const value = getComputedStyle(element).getPropertyValue(property);
  element.remove();
  return value;
}

function dropdown(): LmDropdown {
  const main = document.createElement('main');
  const element = document.createElement('lm-dropdown') as LmDropdown;
  element.value = 'edit';

  const trigger = document.createElement('button');
  trigger.slot = 'trigger';
  trigger.textContent = 'Actions';

  const edit = document.createElement('lm-option') as LmOption;
  edit.value = 'edit';
  edit.innerHTML = '<span slot="label">Edit</span><span slot="description">Modify</span>';

  const duplicate = document.createElement('lm-option') as LmOption;
  duplicate.value = 'duplicate';
  duplicate.textContent = 'Duplicate';

  element.append(trigger, edit, duplicate);
  main.append(element);
  document.body.append(main);
  return element;
}

function select(): LmSelect {
  const main = document.createElement('main');
  const element = document.createElement('lm-select') as LmSelect;
  element.label = 'Plan';
  element.value = 'pro';
  element.innerHTML = `
    <option value="free">Free</option>
    <option value="pro">Pro</option>
  `;
  main.append(element);
  document.body.append(main);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  delete document.documentElement.dataset.lmTheme;
});

describe('theme state colors', () => {
  it('uses semantic tokens for dropdown selection and active rows in dark mode', async () => {
    document.documentElement.dataset.lmTheme = 'dark';
    const element = dropdown();
    await element.updateComplete;
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

    const trigger = element.querySelector('[slot="trigger"]') as HTMLElement;
    trigger.click();
    await element.updateComplete;

    const selected = element.querySelector('lm-option[aria-selected="true"]') as LmOption;
    const label = selected.querySelector('[slot="label"]') as HTMLElement;
    expect(getComputedStyle(selected).backgroundColor).toBe(
      probe('background-color', '--lm-color-accent-soft'),
    );
    expect(getComputedStyle(selected).color).toBe(probe('color', '--lm-color-accent-text'));
    expect(getComputedStyle(label).color).toBe(probe('color', '--lm-color-accent-text'));

    await userEvent.keyboard('{ArrowDown}');
    const active = element.querySelector('lm-option[data-active]') as LmOption;
    expect(active.value).toBe('duplicate');
    expect(getComputedStyle(active).backgroundColor).toBe(
      probe('background-color', '--lm-color-surface-sunken'),
    );
  });

  it('uses the same selected tokens in the select listbox in dark mode', async () => {
    document.documentElement.dataset.lmTheme = 'dark';
    const element = select();
    await element.updateComplete;
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

    element.click();
    await element.updateComplete;

    const selected = element.shadowRoot?.querySelector('.option.selected') as HTMLElement;
    expect(selected).not.toBeNull();
    expect(getComputedStyle(selected).backgroundColor).toBe(
      probe('background-color', '--lm-color-accent-soft'),
    );
    expect(getComputedStyle(selected).color).toBe(probe('color', '--lm-color-accent-text'));
  });

  it('keeps the tooltip surface and border on theme tokens in dark mode', async () => {
    document.documentElement.dataset.lmTheme = 'dark';
    const main = document.createElement('main');
    const tooltip = document.createElement('lm-tooltip') as LmTooltip;
    tooltip.content = 'Helpful text';
    const trigger = document.createElement('button');
    trigger.textContent = 'Trigger';
    tooltip.append(trigger);
    main.append(tooltip);
    document.body.append(main);
    await tooltip.updateComplete;
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));

    tooltip.show();
    await tooltip.updateComplete;

    const surface = tooltip.shadowRoot?.querySelector('[part="surface"]') as HTMLElement;
    const tip = tooltip.shadowRoot?.querySelector('[part="tooltip"]') as HTMLElement;
    expect(getComputedStyle(surface).backgroundColor).toBe(
      probe('background-color', '--lm-color-surface-raised'),
    );
    expect(getComputedStyle(surface).color).toBe(probe('color', '--lm-color-text'));
    expect(getComputedStyle(tip).borderTopColor).toBe(probe('color', '--lm-color-border'));
  });

  it('uses the danger focus ring for invalid controls', async () => {
    const main = document.createElement('main');

    const checkbox = document.createElement('lm-checkbox');
    checkbox.setAttribute('label', 'Accept');
    checkbox.setAttribute('invalid', '');

    const toggle = document.createElement('lm-switch');
    toggle.setAttribute('label', 'Notify');
    toggle.setAttribute('invalid', '');

    const selectControl = document.createElement('lm-select');
    selectControl.setAttribute('label', 'Plan');
    selectControl.setAttribute('invalid', '');
    selectControl.innerHTML = '<option value="a">A</option>';

    const slider = document.createElement('lm-slider');
    slider.setAttribute('label', 'Volume');
    slider.setAttribute('value', '40');
    slider.setAttribute('invalid', '');

    const cases = [
      { host: checkbox, selector: 'input' },
      { host: toggle, selector: 'input' },
      { host: selectControl, selector: '.trigger' },
      { host: slider, selector: 'input' },
    ].map((entry) => {
      const before = document.createElement('button');
      before.textContent = 'Before';
      main.append(before, entry.host);
      return { ...entry, before };
    });

    document.body.append(main);
    await Promise.all(cases.map((entry) => entry.host.updateComplete));

    for (const entry of cases) {
      entry.before.focus();
      await userEvent.keyboard('{Tab}');
      await entry.host.updateComplete;
      const inner = entry.host.shadowRoot?.querySelector(entry.selector) as HTMLElement;
      expect(inner).not.toBeNull();
      expect(getComputedStyle(inner).outlineColor).toBe('rgb(180, 35, 51)');
    }
  });
});
