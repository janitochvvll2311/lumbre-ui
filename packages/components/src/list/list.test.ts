import { afterEach, describe, expect, it, vi } from 'vitest';
import './list.js';
import type { LmList } from './list.js';
import type { LmOption } from '../option/option.js';

function createList(mode: 'none' | 'single' | 'multiple' = 'single'): {
  list: LmList;
  items: LmOption[];
} {
  const list = document.createElement('lm-list') as LmList;
  list.selectionMode = mode;
  list.innerHTML = `
    <lm-option value="a">Alpha</lm-option>
    <lm-option value="b">Beta</lm-option>
    <lm-option value="c" disabled>Gamma</lm-option>
  `;
  document.body.append(list);
  return { list, items: [...list.querySelectorAll('lm-option')] };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-list', () => {
  it('assigns listbox roles and a roving tabindex', async () => {
    const { list, items } = createList();
    await list.updateComplete;

    expect(items[0]?.getAttribute('role')).toBe('option');
    expect(items[0]?.tabIndex).toBe(0);
    expect(items[1]?.tabIndex).toBe(-1);
    expect(items[2]?.getAttribute('aria-disabled')).toBe('true');
  });

  it('selects with click and emits lm-change', async () => {
    const { list, items } = createList();
    await list.updateComplete;
    const onChange = vi.fn();
    list.addEventListener('lm-change', onChange);

    items[1]?.click();
    await list.updateComplete;

    expect(items[1]?.selected).toBe(true);
    expect(items[0]?.selected).toBe(false);
    expect(list.value).toBe('b');
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: 'b', values: ['b'] } }),
    );
  });

  it('supports multiple selection', async () => {
    const { list, items } = createList('multiple');
    await list.updateComplete;

    items[0]?.click();
    items[1]?.click();
    await list.updateComplete;

    expect(list.selectedValues).toEqual(['a', 'b']);
    expect(items[0]?.getAttribute('aria-selected')).toBe('true');
    expect(items[1]?.getAttribute('aria-selected')).toBe('true');
  });

  it('navigates with the keyboard and skips disabled items', async () => {
    const { list, items } = createList();
    await list.updateComplete;
    items[1]?.focus();
    items[1]?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );
    await list.updateComplete;

    expect(list.value).toBe('a');
    expect(document.activeElement).toBe(items[0]);
  });

  it('jumps to an item by its initial letter without changing selection', async () => {
    const { list, items } = createList();
    await list.updateComplete;
    const onChange = vi.fn();
    list.addEventListener('lm-change', onChange);
    items[0]?.focus();

    items[0]?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'b', bubbles: true, composed: true }),
    );
    await list.updateComplete;

    expect(document.activeElement).toBe(items[1]);
    expect(list.value).toBe('');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('uses list semantics without selection', async () => {
    const { list, items } = createList('none');
    await list.updateComplete;

    expect(items[0]?.getAttribute('role')).toBe('listitem');
    expect(items[0]?.hasAttribute('aria-selected')).toBe(false);
    items[0]?.click();
    await list.updateComplete;
    expect(items[0]?.selected).toBe(false);
  });
});
