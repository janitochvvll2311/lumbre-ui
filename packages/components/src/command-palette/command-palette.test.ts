import { afterEach, describe, expect, it, vi } from 'vitest';
import './command-palette.js';
import './command-item.js';
import type { LmCommandPalette } from './command-palette.js';
import type { LmCommandItem } from './command-item.js';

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

function createItem(
  value: string,
  label: string,
  options: { keywords?: string; disabled?: boolean; description?: string } = {},
): LmCommandItem {
  const item = document.createElement('lm-command-item') as LmCommandItem;
  item.value = value;
  item.label = label;
  if (options.keywords) item.keywords = options.keywords;
  if (options.disabled) item.disabled = true;
  if (options.description) {
    const description = document.createElement('span');
    description.slot = 'description';
    description.textContent = options.description;
    item.append(description);
  }
  return item;
}

function createPalette() {
  const trigger = document.createElement('button');
  trigger.textContent = 'Open palette';

  const palette = document.createElement('lm-command-palette') as LmCommandPalette;
  palette.label = 'Command palette';
  const home = createItem('home', 'Go home', { keywords: 'start dashboard' });
  const settings = createItem('settings', 'Open settings', {
    description: 'Preferences and account',
  });
  const remove = createItem('delete', 'Delete workspace', { disabled: true });

  palette.append(home, settings, remove);
  document.body.append(trigger, palette);
  return { palette, trigger, home, settings, remove };
}

function inputOf(palette: LmCommandPalette): HTMLInputElement {
  const input = palette.shadowRoot?.querySelector('input');
  if (!input) throw new Error('Missing input');
  return input;
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
});

describe('lm-command-palette', () => {
  it('opens the native dialog, locks scroll and focuses the search', async () => {
    const { palette, trigger } = createPalette();
    const onOpen = vi.fn();
    palette.addEventListener('lm-open', onOpen);
    await palette.updateComplete;

    trigger.focus();
    palette.show();
    await palette.updateComplete;

    const dialog = palette.shadowRoot?.querySelector('dialog');
    expect(palette.open).toBe(true);
    expect(dialog?.open).toBe(true);
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(dialog?.getAttribute('aria-label')).toBe('Command palette');
    expect(palette.shadowRoot?.activeElement).toBe(inputOf(palette));
    expect(document.body.style.overflow).toBe('hidden');
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('filters items and exposes option/combobox semantics', async () => {
    const { palette, home, settings, remove } = createPalette();
    await palette.updateComplete;
    palette.show();
    await palette.updateComplete;

    const input = inputOf(palette);
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-controls')).toBe(
      palette.shadowRoot?.querySelector('[role="listbox"]')?.id,
    );
    expect(home.getAttribute('role')).toBe('option');
    expect(remove.getAttribute('aria-disabled')).toBe('true');

    input.value = 'preferences';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await palette.updateComplete;

    expect(settings.hidden).toBe(false);
    expect(home.hidden).toBe(true);
    expect(remove.hidden).toBe(true);
    expect(input.getAttribute('aria-activedescendant')).toBe(settings.id);
  });

  it('navigates with the keyboard and skips disabled items', async () => {
    const { palette, home, settings, remove } = createPalette();
    await palette.updateComplete;
    palette.show();
    await palette.updateComplete;

    const input = inputOf(palette);
    expect(home.active).toBe(true);

    keydown(input, 'ArrowDown');
    await palette.updateComplete;
    expect(settings.active).toBe(true);
    expect(remove.active).toBe(false);

    keydown(input, 'ArrowDown');
    await palette.updateComplete;
    expect(home.active).toBe(true);

    keydown(input, 'ArrowUp');
    await palette.updateComplete;
    expect(settings.active).toBe(true);

    keydown(input, 'End');
    await palette.updateComplete;
    expect(settings.active).toBe(true);

    keydown(input, 'Home');
    await palette.updateComplete;
    expect(home.active).toBe(true);
  });

  it('selects with Enter and emits lm-select before closing', async () => {
    const { palette, trigger } = createPalette();
    const onSelect = vi.fn();
    const onClose = vi.fn();
    palette.addEventListener('lm-select', onSelect);
    palette.addEventListener('lm-close', onClose);
    await palette.updateComplete;

    trigger.focus();
    palette.show();
    await palette.updateComplete;

    const input = inputOf(palette);
    keydown(input, 'ArrowDown');
    keydown(input, 'Enter');
    await palette.updateComplete;

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: 'settings', label: 'Open settings' } }),
    );
    expect(onClose).toHaveBeenCalledWith(expect.objectContaining({ detail: { reason: 'select' } }));
    expect(palette.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('selects with a click and ignores disabled items', async () => {
    const { palette, home, remove } = createPalette();
    const onSelect = vi.fn();
    palette.addEventListener('lm-select', onSelect);
    await palette.updateComplete;
    palette.show();
    await palette.updateComplete;

    remove.click();
    expect(onSelect).not.toHaveBeenCalled();

    home.click();
    await palette.updateComplete;
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: 'home', label: 'Go home' } }),
    );
  });

  it('closes with Escape and restores focus', async () => {
    const { palette, trigger } = createPalette();
    const onClose = vi.fn();
    palette.addEventListener('lm-close', onClose);
    await palette.updateComplete;

    trigger.focus();
    palette.show();
    await palette.updateComplete;

    keydown(inputOf(palette), 'Escape');
    await palette.updateComplete;

    expect(palette.open).toBe(false);
    expect(onClose).toHaveBeenCalledWith(expect.objectContaining({ detail: { reason: 'escape' } }));
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on backdrop clicks', async () => {
    const { palette } = createPalette();
    const onClose = vi.fn();
    palette.addEventListener('lm-close', onClose);
    await palette.updateComplete;
    palette.show();
    await palette.updateComplete;

    palette.shadowRoot?.querySelector('dialog')?.click();
    await palette.updateComplete;

    expect(onClose).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { reason: 'backdrop' } }),
    );
  });

  it('renders the empty state when no item matches', async () => {
    const { palette } = createPalette();
    await palette.updateComplete;
    palette.show();
    await palette.updateComplete;

    const input = inputOf(palette);
    input.value = 'zzzz';
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await palette.updateComplete;

    expect(palette.shadowRoot?.querySelector('[part~="empty"]')).not.toBeNull();
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
  });
});
