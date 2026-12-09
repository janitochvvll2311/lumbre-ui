import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReorderController } from './reorder.js';

function createList() {
  const main = document.createElement('main');
  const host = document.createElement('div');
  host.style.display = 'flex';
  host.style.flexDirection = 'column';
  host.style.inlineSize = '12rem';
  main.append(host);
  document.body.append(main);

  const items = ['one', 'two', 'three'].map((name) => {
    const item = document.createElement('div');
    item.dataset.name = name;
    item.style.blockSize = '2rem';
    item.textContent = name;
    const handle = document.createElement('span');
    handle.dataset.handle = '';
    handle.textContent = '⠿';
    item.append(handle);
    host.append(item);
    return item;
  });

  return { host, items };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('ReorderController in the browser', () => {
  it('reorders a vertical list from its handle', async () => {
    const { host, items } = createList();
    const onReorder = vi.fn();
    const controller = new ReorderController(host, {
      items: () => [...host.querySelectorAll<HTMLElement>('[data-name]')],
      handle: (item) => item.querySelector('[data-handle]'),
      axis: 'y',
      animateDragged: true,
      onReorder,
    });

    const from = items[0]!.getBoundingClientRect();
    const to = items[2]!.getBoundingClientRect();
    const handle = items[0]!.querySelector<HTMLElement>('[data-handle]')!;

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        clientX: from.left + 4,
        clientY: from.top + from.height / 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: to.left + 4,
        clientY: to.bottom - 2,
      }),
    );
    expect(items[0]!.getAnimations().length).toBeGreaterThan(0);
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(
      [...host.querySelectorAll<HTMLElement>('[data-name]')].map((item) => item.dataset.name),
    ).toEqual(['two', 'three', 'one']);
    expect(onReorder).toHaveBeenCalledWith(expect.objectContaining({ from: 0, to: 2 }));

    controller.destroy();
  });

  it('auto-scrolls the container while dragging near an edge', async () => {
    const main = document.createElement('main');
    const host = document.createElement('div');
    host.style.cssText = 'display:flex;inline-size:12rem;overflow-x:auto;overflow-y:hidden';
    const items = Array.from({ length: 10 }, (_, index) => {
      const item = document.createElement('div');
      item.dataset.name = `item-${index}`;
      item.style.cssText = 'flex:none;inline-size:6rem;block-size:2rem';
      item.textContent = `Item ${index}`;
      host.append(item);
      return item;
    });
    main.append(host);
    document.body.append(main);
    host.scrollLeft = host.scrollWidth;

    const controller = new ReorderController(host, {
      items: () => [...host.querySelectorAll<HTMLElement>('[data-name]')],
      axis: 'x',
      scrollContainer: () => host,
    });

    const start = items[9]!.getBoundingClientRect();
    items[9]!.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        button: 0,
        clientX: start.left + start.width / 2,
        clientY: start.top + start.height / 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: host.getBoundingClientRect().left + 2,
        clientY: host.getBoundingClientRect().top + 10,
      }),
    );

    const before = host.scrollLeft;
    await new Promise((resolve) => setTimeout(resolve, 120));
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(host.scrollLeft).toBeLessThan(before - 20);
    controller.destroy();
  });
});
