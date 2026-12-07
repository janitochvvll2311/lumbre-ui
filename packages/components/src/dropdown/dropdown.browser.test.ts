import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './dropdown.js';
import '../button/button.js';
import '../option/option.js';
import type { LmDropdown } from './dropdown.js';
import type { LmButton } from '../button/button.js';
import type { LmOption } from '../option/option.js';

function createDropdown(options: { width?: string } = {}): {
  dropdown: LmDropdown;
  trigger: LmButton;
  edit: LmOption;
  remove: LmOption;
} {
  const main = document.createElement('main');
  if (options.width) main.style.width = options.width;
  const dropdown = document.createElement('lm-dropdown') as LmDropdown;

  const trigger = document.createElement('lm-button') as LmButton;
  trigger.slot = 'trigger';
  trigger.textContent = 'Actions';

  const edit = document.createElement('lm-option') as LmOption;
  edit.value = 'edit';
  edit.innerHTML = '<span slot="label">Edit</span><span slot="description">Modify this item</span>';

  const remove = document.createElement('lm-option') as LmOption;
  remove.value = 'delete';
  remove.textContent = 'Delete';

  const disabled = document.createElement('lm-option') as LmOption;
  disabled.value = 'archive';
  disabled.textContent = 'Archive';
  disabled.disabled = true;

  dropdown.append(trigger, edit, remove, disabled);
  main.append(dropdown);
  document.body.append(main);
  return { dropdown, trigger, edit, remove };
}

function innerButton(trigger: LmButton): HTMLButtonElement | null {
  return trigger.shadowRoot?.querySelector('button') ?? null;
}

function deepActive(): Element | null {
  let active: Element | null = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
  resetViewport();
});

describe('lm-dropdown in the browser', () => {
  it('opens from a delegating trigger and selects a rich option', async () => {
    const { dropdown, trigger, remove } = createDropdown();
    const onChange = vi.fn();
    dropdown.addEventListener('lm-change', onChange);
    await dropdown.updateComplete;
    await trigger.updateComplete;
    await nextFrame();

    const button = innerButton(trigger);
    expect(button?.getAttribute('aria-haspopup')).toBe('listbox');
    expect(button?.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await dropdown.updateComplete;

    expect(dropdown.open).toBe(true);
    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(dropdown.shadowRoot?.querySelector('[role="listbox"]')).not.toBeNull();
    expect(remove.getAttribute('role')).toBe('option');

    remove.click();
    await dropdown.updateComplete;

    expect(dropdown.value).toBe('delete');
    expect(dropdown.open).toBe(false);
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ detail: { value: 'delete' } }));
  });

  it('uses comfortable option row heights', async () => {
    const { dropdown, trigger, edit, remove } = createDropdown();
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;

    expect(edit.getBoundingClientRect().height).toBeGreaterThanOrEqual(35);
    expect(remove.getBoundingClientRect().height).toBeGreaterThanOrEqual(35);
  });

  it('navigates with the keyboard and closes on Escape', async () => {
    const { dropdown, trigger, edit, remove } = createDropdown();
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    expect(deepActive()).toBe(edit);

    await userEvent.keyboard('{ArrowDown}');
    expect(deepActive()).toBe(remove);
    expect(remove.hasAttribute('data-active')).toBe(true);

    await userEvent.keyboard('{Escape}');
    await dropdown.updateComplete;

    expect(dropdown.open).toBe(false);
    expect(deepActive()).toBe(innerButton(trigger));
  });

  it('selects with Enter and restores focus to the trigger', async () => {
    const { dropdown, trigger, remove } = createDropdown();
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await dropdown.updateComplete;

    expect(dropdown.value).toBe('delete');
    expect(dropdown.open).toBe(false);
    expect(deepActive()).toBe(innerButton(trigger));
    expect(remove.getAttribute('aria-selected')).toBe('true');
  });

  it('closes when interacting outside', async () => {
    const { dropdown, trigger } = createDropdown();
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    expect(dropdown.open).toBe(true);

    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    await new Promise((resolve) => setTimeout(resolve, 20));
    await dropdown.updateComplete;

    expect(dropdown.open).toBe(false);
  });

  it('resolves auto to popover on a wide container', async () => {
    setViewport('desktop');
    const { dropdown, trigger } = createDropdown({ width: '900px' });
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;

    expect(dropdown.resolvedPresentation).toBe('popover');
    expect(dropdown.shadowRoot?.querySelector('.sheet')).toBeNull();
    expect(dropdown.shadowRoot?.querySelector('[role="listbox"]')).not.toBeNull();
  });

  it('does not move focus when hovering an option', async () => {
    const { dropdown, trigger, edit, remove } = createDropdown();
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    expect(deepActive()).toBe(edit);

    await userEvent.hover(remove);
    await dropdown.updateComplete;

    expect(remove.hasAttribute('data-active')).toBe(true);
    expect(deepActive()).toBe(edit);
  });

  it('supports typeahead and Home/End', async () => {
    const { dropdown, trigger, edit, remove } = createDropdown();
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;

    await userEvent.keyboard('d');
    expect(remove.hasAttribute('data-active')).toBe(true);

    await userEvent.keyboard('{Home}');
    expect(edit.hasAttribute('data-active')).toBe(true);

    await userEvent.keyboard('{End}');
    expect(remove.hasAttribute('data-active')).toBe(true);
  });

  it('closes when disabled while open', async () => {
    const { dropdown, trigger } = createDropdown();
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;
    expect(dropdown.open).toBe(true);

    dropdown.disabled = true;
    await dropdown.updateComplete;

    expect(dropdown.open).toBe(false);
  });

  it('uses a dialog surface for the sheet presentation', async () => {
    setViewport('mobile');
    const { dropdown, trigger } = createDropdown();
    dropdown.presentation = 'sheet';
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;

    expect(dropdown.resolvedPresentation).toBe('sheet');
    const sheet = dropdown.shadowRoot?.querySelector('.sheet');
    expect(sheet?.getAttribute('role')).toBe('dialog');
    expect(sheet?.getAttribute('aria-modal')).toBe('true');
    expect(sheet?.getAttribute('aria-label')).toBe('Actions');
  });

  it('has no axe violations while open', async () => {
    const { dropdown, trigger } = createDropdown();
    await dropdown.updateComplete;
    await trigger.updateComplete;

    trigger.click();
    await dropdown.updateComplete;

    await expectAxeClean();
  });
});
