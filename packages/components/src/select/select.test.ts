import { afterEach, describe, expect, it, vi } from 'vitest';
import './select.js';
import type { LmSelect } from './select.js';

function createSelect(options?: { placeholder?: string; value?: string }): LmSelect {
  const select = document.createElement('lm-select') as LmSelect;
  select.label = 'Plan';
  if (options?.placeholder) select.placeholder = options.placeholder;
  if (options?.value !== undefined) select.setAttribute('value', options.value);
  select.innerHTML = `
    <option value="free">Free</option>
    <option value="pro">Pro</option>
    <option value="team" disabled>Team</option>
  `;
  document.body.append(select);
  return select;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-select', () => {
  it('renders a trigger and selects the first option by default', async () => {
    const select = createSelect();
    await select.updateComplete;

    const trigger = select.shadowRoot?.querySelector('.trigger');
    expect(trigger).toBeInstanceOf(HTMLButtonElement);
    expect(trigger?.getAttribute('role')).toBe('combobox');
    expect(select.value).toBe('free');
    expect(select.shadowRoot?.querySelector('.value')?.textContent).toContain('Free');
  });

  it('keeps the value empty when a placeholder is set', async () => {
    const select = createSelect({ placeholder: 'Choose a plan' });
    await select.updateComplete;

    expect(select.value).toBe('');
    expect(select.shadowRoot?.querySelector('.value')?.textContent).toContain('Choose a plan');
  });

  it('opens, selects an option and emits lm-change', async () => {
    const select = createSelect();
    await select.updateComplete;

    const onChange = vi.fn();
    select.addEventListener('lm-change', onChange);

    select.shadowRoot?.querySelector<HTMLButtonElement>('.trigger')?.click();
    await select.updateComplete;

    expect(select.open).toBe(true);
    expect(select.shadowRoot?.querySelector('[role="listbox"]')).not.toBeNull();

    const options = select.shadowRoot?.querySelectorAll('[role="option"]');
    (options?.[1] as HTMLElement).click();
    await select.updateComplete;

    expect(select.value).toBe('pro');
    expect(select.open).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'pro' });
  });

  it('navigates with the keyboard and skips disabled options', async () => {
    const select = createSelect();
    select.value = 'pro';
    await select.updateComplete;

    const trigger = select.shadowRoot?.querySelector('.trigger') as HTMLButtonElement;

    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );
    await select.updateComplete;

    expect(select.open).toBe(true);

    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );
    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
    );
    await select.updateComplete;

    expect(select.value).toBe('free');
  });

  it('wires help text with aria-describedby', async () => {
    const select = createSelect();
    select.helpText = 'You can change this later.';
    await select.updateComplete;

    const trigger = select.shadowRoot?.querySelector('.trigger');
    const help = select.shadowRoot?.querySelector('.help');

    expect(help?.textContent).toContain('You can change this later.');
    expect(trigger?.getAttribute('aria-describedby')).toBe(help?.id);
  });

  it('shows a default error for declarative invalid', async () => {
    const select = createSelect();
    select.invalid = true;
    await select.updateComplete;

    const trigger = select.shadowRoot?.querySelector('.trigger');
    const error = select.shadowRoot?.querySelector('.help.error');
    const live = select.shadowRoot?.querySelector('.live');

    expect(trigger?.getAttribute('aria-invalid')).toBe('true');
    expect(error?.textContent).toContain('Invalid value');
    expect(live?.textContent).toContain('Invalid value');
  });

  it('resets to the initial value', async () => {
    const select = createSelect({ value: 'pro' });
    await select.updateComplete;

    select.value = 'free';
    await select.updateComplete;
    select.formResetCallback();
    await select.updateComplete;

    expect(select.value).toBe('pro');
  });
});
