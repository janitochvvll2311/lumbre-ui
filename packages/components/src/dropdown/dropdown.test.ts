import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './dropdown.js';
import type { LmDropdown } from './dropdown.js';
import '../option/option.js';
import type { LmOption } from '../option/option.js';

function createDropdown(options: { value?: string; disabled?: boolean } = {}) {
  const dropdown = document.createElement('lm-dropdown') as LmDropdown;
  if (options.value !== undefined) dropdown.value = options.value;
  if (options.disabled) dropdown.disabled = true;

  const trigger = document.createElement('button');
  trigger.slot = 'trigger';
  trigger.textContent = 'Actions';

  const edit = document.createElement('lm-option') as LmOption;
  edit.value = 'edit';
  edit.textContent = 'Edit';

  const remove = document.createElement('lm-option') as LmOption;
  remove.value = 'delete';
  remove.textContent = 'Delete';

  const disabled = document.createElement('lm-option') as LmOption;
  disabled.value = 'archive';
  disabled.textContent = 'Archive';
  disabled.disabled = true;

  dropdown.append(trigger, edit, remove, disabled);
  document.body.append(dropdown);
  return { dropdown, trigger, edit, remove, disabled };
}

function keydown(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('lm-dropdown', () => {
  it('opens from the trigger and exposes listbox semantics', async () => {
    const { dropdown, trigger } = createDropdown();
    await dropdown.updateComplete;

    trigger.click();
    await dropdown.updateComplete;

    expect(dropdown.open).toBe(true);
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const listbox = dropdown.shadowRoot?.querySelector('[role="listbox"]');
    expect(listbox).not.toBeNull();
    expect(listbox?.getAttribute('aria-label')).toBe('Actions');
    expect(dropdown.querySelector('lm-option')?.getAttribute('role')).toBe('option');
  });

  it('selects an option, emits lm-change and returns to the trigger', async () => {
    const { dropdown, trigger, edit, remove } = createDropdown();
    const onChange = vi.fn();
    dropdown.addEventListener('lm-change', onChange);
    await dropdown.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    remove.click();
    await dropdown.updateComplete;

    expect(dropdown.value).toBe('delete');
    expect(dropdown.open).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(remove.getAttribute('aria-selected')).toBe('true');
    expect(edit.getAttribute('aria-selected')).toBe('false');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: 'delete' } }));
  });

  it('opens with the keyboard and moves the active option', async () => {
    const { dropdown, trigger, edit, remove } = createDropdown();
    await dropdown.updateComplete;

    const down = keydown(trigger, 'ArrowDown');
    await dropdown.updateComplete;
    expect(down.defaultPrevented).toBe(true);
    expect(dropdown.open).toBe(true);
    expect(edit.hasAttribute('data-active')).toBe(true);

    keydown(edit, 'ArrowDown');
    await dropdown.updateComplete;
    expect(remove.hasAttribute('data-active')).toBe(true);

    keydown(remove, 'Enter');
    await dropdown.updateComplete;
    expect(dropdown.value).toBe('delete');
    expect(dropdown.open).toBe(false);
  });

  it('skips disabled options', async () => {
    const { dropdown, trigger, edit, remove, disabled } = createDropdown();
    await dropdown.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    expect(edit.hasAttribute('data-active')).toBe(true);

    keydown(edit, 'ArrowDown');
    await dropdown.updateComplete;
    expect(remove.hasAttribute('data-active')).toBe(true);
    expect(disabled.hasAttribute('data-active')).toBe(false);

    keydown(remove, 'ArrowDown');
    await dropdown.updateComplete;
    expect(edit.hasAttribute('data-active')).toBe(true);
    expect(disabled.hasAttribute('data-active')).toBe(false);
  });

  it('closes with Escape', async () => {
    const { dropdown, trigger } = createDropdown();
    await dropdown.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    expect(dropdown.open).toBe(true);

    keydown(trigger, 'Escape');
    await dropdown.updateComplete;
    expect(dropdown.open).toBe(false);
  });

  it('does not open when disabled', async () => {
    const { dropdown, trigger } = createDropdown({ disabled: true });
    await dropdown.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    expect(dropdown.open).toBe(false);
    expect(trigger.getAttribute('aria-disabled')).toBe('true');
  });

  it('restores trigger ARIA attributes when disconnected', async () => {
    const { dropdown, trigger } = createDropdown();
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    await dropdown.updateComplete;

    dropdown.remove();
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('uses the selected option when opening', async () => {
    const { dropdown, trigger, remove } = createDropdown({ value: 'delete' });
    await dropdown.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    expect(remove.hasAttribute('data-active')).toBe(true);
    expect(remove.getAttribute('aria-selected')).toBe('true');
  });
});
