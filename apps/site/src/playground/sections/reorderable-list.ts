// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import { ReorderGesture } from '@lumbre-ui/core';
import type { LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="reorderable-list">
      <h2>Reorderable list</h2>
      <p class="muted">
        Drag the handle to reorder. Focus an item and use Alt+Up/Alt+Down for keyboard reordering.
      </p>
      <ul id="reorder-list" class="reorder-list">
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Inbox</span>
        </li>
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Today</span>
        </li>
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Upcoming</span>
        </li>
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Projects</span>
        </li>
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Archive</span>
        </li>
      </ul>
      <p class="muted">Order: <span id="reorder-status"></span></p>
    </section>

    <section class="section" data-page="reorderable-list">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="reorder-count" label="Items" value="5">
          <option value="3">3 items</option>
          <option value="5">5 items</option>
          <option value="8">8 items</option>
        </lm-select>
        <lm-select id="reorder-preset" label="Order" value="default">
          <option value="default">Default</option>
          <option value="reverse">Reverse</option>
        </lm-select>
      </div>
      <p id="reorder-config-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const reorderList = document.querySelector<HTMLElement>('#reorder-list');
  const reorderStatus = document.querySelector<HTMLElement>('#reorder-status');

  if (reorderList) {
    const listItems = (): HTMLElement[] => [
      ...reorderList.querySelectorAll<HTMLElement>('.reorder-item'),
    ];
    const layoutRect = (item: HTMLElement): DOMRect => {
      const parent = item.offsetParent as HTMLElement | null;
      const parentRect = parent?.getBoundingClientRect();
      const left = (parentRect?.left ?? 0) + item.offsetLeft;
      const top = (parentRect?.top ?? 0) + item.offsetTop;
      return new DOMRect(left, top, item.offsetWidth, item.offsetHeight);
    };
    const itemAtPoint = (x: number, y: number): HTMLElement | null => {
      let nearest: HTMLElement | null = null;
      let nearestDistance = Number.POSITIVE_INFINITY;

      for (const item of listItems()) {
        const rect = layoutRect(item);
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return item;
        const dx = Math.max(rect.left - x, 0, x - rect.right);
        const dy = Math.max(rect.top - y, 0, y - rect.bottom);
        const distance = Math.hypot(dx, dy);
        if (distance < nearestDistance) {
          nearest = item;
          nearestDistance = distance;
        }
      }

      return nearest;
    };
    const updateStatus = (): void => {
      if (!reorderStatus) return;
      reorderStatus.textContent = listItems()
        .map((item) => item.textContent?.replace('⠿', '').trim())
        .join(', ');
    };

    const reorderController = new ReorderGesture(reorderList, {
      items: listItems,
      handle: (item) => item.querySelector('.reorder-handle'),
      axis: 'y',
      targetAtPoint: itemAtPoint,
      rectOf: layoutRect,
      animateDragged: true,
      onReorder: updateStatus,
    });

    reorderList.addEventListener('keydown', (event) => {
      if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
      const item = (event.target as Element | null)?.closest<HTMLElement>('.reorder-item');
      if (!item) return;

      const items = listItems();
      const index = items.indexOf(item);
      const target = items[index + (event.key === 'ArrowDown' ? 1 : -1)];
      if (!target) return;

      event.preventDefault();
      reorderController.move(item, target, event.key === 'ArrowDown');
      item.focus();
      updateStatus();
    });

    updateStatus();
  }

  const reorderCount = document.querySelector<LmSelect>('#reorder-count');
  const reorderPreset = document.querySelector<LmSelect>('#reorder-preset');
  const reorderConfigStatus = document.querySelector<HTMLElement>('#reorder-config-status');

  function updateReorderDemo(): void {
    if (!reorderList) return;
    const names = ['Inbox', 'Today', 'Upcoming', 'Projects', 'Archive', 'Later', 'Someday', 'Done'];
    const count = Number(reorderCount?.value || 5);
    const ordered =
      reorderPreset?.value === 'reverse' ? names.slice(0, count).reverse() : names.slice(0, count);
    reorderList.replaceChildren();
    for (const name of ordered) {
      const item = document.createElement('li');
      item.className = 'reorder-item';
      item.tabIndex = 0;
      const handle = document.createElement('span');
      handle.className = 'reorder-handle';
      handle.setAttribute('aria-hidden', 'true');
      handle.textContent = '⠿';
      const label = document.createElement('span');
      label.textContent = name;
      item.append(handle, label);
      reorderList.append(item);
    }
    if (reorderConfigStatus) {
      reorderConfigStatus.textContent = `${count} items · ${reorderPreset?.value ?? 'default'} order`;
    }
    if (reorderStatus) reorderStatus.textContent = ordered.join(', ');
  }

  for (const select of [reorderCount, reorderPreset]) {
    select?.addEventListener('lm-change', updateReorderDemo);
  }
  updateReorderDemo();
}
