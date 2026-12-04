import { afterEach, describe, expect, it, vi } from 'vitest';
import './radio-group.js';
import type { LmRadio } from '../radio/radio.js';
import type { LmRadioGroup } from './radio-group.js';

function createGroup(initialValue?: string): LmRadioGroup {
  const group = document.createElement('lm-radio-group') as LmRadioGroup;
  group.label = 'Plan';
  if (initialValue !== undefined) group.setAttribute('value', initialValue);
  group.innerHTML = `
    <lm-radio value="free">Free</lm-radio>
    <lm-radio value="pro">Pro</lm-radio>
    <lm-radio value="team" disabled>Team</lm-radio>
  `;
  document.body.append(group);
  return group;
}

function radio(group: LmRadioGroup, value: string): LmRadio {
  return group.querySelector(`lm-radio[value="${value}"]`) as LmRadio;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-radio-group', () => {
  it('renders a fieldset with a legend and the options', async () => {
    const group = createGroup();
    await group.updateComplete;

    expect(group.shadowRoot?.querySelector('fieldset')).not.toBeNull();
    expect(group.shadowRoot?.querySelector('legend')?.textContent).toContain('Plan');
    expect(group.radios).toHaveLength(3);
  });

  it('assigns a single tab stop and marks the selected option', async () => {
    const group = createGroup();
    group.value = 'pro';
    await group.updateComplete;

    expect(radio(group, 'pro').checked).toBe(true);
    expect(radio(group, 'free').checked).toBe(false);
    expect(radio(group, 'pro').shadowRoot?.querySelector('input')?.tabIndex).toBe(0);
    expect(radio(group, 'free').shadowRoot?.querySelector('input')?.tabIndex).toBe(-1);
    expect(radio(group, 'team').shadowRoot?.querySelector('input')?.tabIndex).toBe(-1);
  });

  it('updates the value and emits lm-change when an option is selected', async () => {
    const group = createGroup();
    group.value = 'free';
    await group.updateComplete;

    const onChange = vi.fn();
    group.addEventListener('lm-change', onChange);

    const input = radio(group, 'pro').shadowRoot?.querySelector('input') as HTMLInputElement;
    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect(group.value).toBe('pro');
    expect(radio(group, 'pro').checked).toBe(true);
    expect(radio(group, 'free').checked).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'pro' });
  });

  it('clears the value when the selected option is clicked again', async () => {
    const group = createGroup('free');
    await group.updateComplete;

    const onChange = vi.fn();
    group.addEventListener('lm-change', onChange);

    radio(group, 'free').click();
    await group.updateComplete;

    expect(group.value).toBe('');
    expect(radio(group, 'free').checked).toBe(false);
    expect((onChange.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: '' });
  });

  it('syncs the checked state when value changes programmatically', async () => {
    const group = createGroup();
    await group.updateComplete;

    group.value = 'team';
    await group.updateComplete;

    expect(radio(group, 'team').checked).toBe(true);
    expect(radio(group, 'free').checked).toBe(false);
  });

  it('wires help text with aria-describedby', async () => {
    const group = createGroup();
    group.helpText = 'You can change this later.';
    await group.updateComplete;

    const fieldset = group.shadowRoot?.querySelector('fieldset');
    const help = group.shadowRoot?.querySelector('.help');

    expect(help?.textContent).toContain('You can change this later.');
    expect(fieldset?.getAttribute('aria-describedby')).toBe(help?.id);
  });

  it('shows a default error for declarative invalid', async () => {
    const group = createGroup();
    group.invalid = true;
    await group.updateComplete;

    const fieldset = group.shadowRoot?.querySelector('fieldset');
    const error = group.shadowRoot?.querySelector('.help.error');
    const live = group.shadowRoot?.querySelector('.live');

    expect(fieldset?.getAttribute('aria-invalid')).toBe('true');
    expect(error?.textContent).toContain('Invalid value');
    expect(live?.textContent).toContain('Invalid value');
  });

  it('resets to the initial value and disables the options', async () => {
    const group = createGroup('free');
    await group.updateComplete;

    group.value = 'pro';
    await group.updateComplete;
    group.formResetCallback();
    await group.updateComplete;

    expect(group.value).toBe('free');
    expect(radio(group, 'free').checked).toBe(true);

    group.disabled = true;
    await group.updateComplete;
    expect(radio(group, 'free').shadowRoot?.querySelector('input')?.disabled).toBe(true);
  });
});
