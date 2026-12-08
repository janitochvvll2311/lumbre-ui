import { afterEach, describe, expect, it, vi } from 'vitest';
import './list.js';
import './list-item.js';
import type { LmList } from './list.js';
import type { LmListItem } from './list-item.js';

function createList(mode: 'none' | 'single' | 'multiple' = 'single'): {
  list: LmList;
  items: LmListItem[];
} {
  const list = document.createElement('lm-list') as LmList;
  list.selectionMode = mode;
  list.innerHTML = `
    <lm-list-item value="a">Alpha</lm-list-item>
    <lm-list-item value="b">Beta</lm-list-item>
    <lm-list-item value="c" disabled>Gamma</lm-list-item>
  `;
  document.body.append(list);
  return { list, items: [...list.querySelectorAll('lm-list-item')] };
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
