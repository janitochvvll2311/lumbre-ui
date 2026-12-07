import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReorderController } from './reorder.js';

function createList() {
  const host = document.createElement('div');
  const items = ['a', 'b', 'c'].map((name) => {
    const item = document.createElement('div');
    item.dataset.name = name;
    item.textContent = name;
    host.append(item);
    return item;
  });
  document.body.append(host);
  return { host, items };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('ReorderController', () => {
  it('moves items and their companions', () => {
    const { host, items } = createList();
    const companions = new Map<HTMLElement, HTMLElement>();
    for (const item of items) {
      const companion = document.createElement('div');
      companion.dataset.companion = item.dataset.name ?? '';
      companion.textContent = item.dataset.name ?? '';
      host.append(companion);
      companions.set(item, companion);
    }
    const onReorder = vi.fn();
    const controller = new ReorderController(host, {
      items: () => [...host.querySelectorAll<HTMLElement>('[data-name]')],
      companions: (item) => [companions.get(item)!],
      onReorder,
    });

    controller.move(items[0]!, items[2]!, true);
    expect([...host.querySelectorAll('[data-name]')].map((item) => item.textContent)).toEqual([
      'b',
      'c',
      'a',
    ]);
    expect([...host.querySelectorAll('[data-companion]')].map((item) => item.textContent)).toEqual([
      'b',
      'c',
      'a',
    ]);

    controller.destroy();
  });

  it('does not start a drag when disabled or outside a handle', () => {
    const { host, items } = createList();
    const handle = document.createElement('span');
    items[0]!.append(handle);
    const controller = new ReorderController(host, {
      items: () => items,
      enabled: () => false,
      handle: () => handle,
    });

    items[0]!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
    expect(controller.dragging).toBe(false);
    controller.destroy();
  });
});
