import { describe, expect, it, vi } from 'vitest';
import { DisclosureGroupController, type DisclosureGroupItem } from './disclosure-group.js';

interface Item extends DisclosureGroupItem {
  open: boolean;
  disabled?: boolean;
}

function createItems(...names: string[]): Item[] {
  return names.map((name) => ({ name, open: false }));
}

function createGroup(
  items: Item[],
  options: { single?: boolean; focus?: (item: Item) => void } = {},
) {
  const setOpen = vi.fn<(item: Item, open: boolean) => void>((item, open) => {
    item.open = open;
  });
  const group = new DisclosureGroupController<Item>({
    items: () => items,
    single: () => options.single ?? true,
    isOpen: (item) => item.open,
    setOpen,
    isDisabled: (item) => item.disabled === true,
    focus: options.focus,
  });
  return { group, setOpen };
}

describe('DisclosureGroupController', () => {
  it('closes the other open items in single mode', () => {
    const items = createItems('one', 'two', 'three');
    const { group, setOpen } = createGroup(items);
    items[0]!.open = true;

    group.request(items[1]!, true);

    expect(items.map((item) => item.open)).toEqual([false, true, false]);
    expect(group.activeName).toBe('two');
    expect(setOpen).toHaveBeenCalledTimes(2);
  });

  it('keeps several items open outside single mode', () => {
    const items = createItems('one', 'two');
    const { group } = createGroup(items, { single: false });

    group.request(items[0]!, true);
    group.request(items[1]!, true);

    expect(items.map((item) => item.open)).toEqual([true, true]);
  });

  it('does not open disabled items', () => {
    const items = createItems('one');
    items[0]!.disabled = true;
    const { group, setOpen } = createGroup(items);

    group.request(items[0]!, true);

    expect(items[0]!.open).toBe(false);
    expect(setOpen).not.toHaveBeenCalled();
  });

  it('keeps the active item when it is still open', () => {
    const items = createItems('one', 'two', 'three');
    const { group } = createGroup(items);
    items[0]!.open = true;
    items[1]!.open = true;
    group.activate(items[1]!);

    group.sync();

    expect(items[0]!.open).toBe(false);
    expect(items[1]!.open).toBe(true);
    expect(group.activeName).toBe('two');
  });

  it('moves focus with wrap and skips disabled items', () => {
    const items = createItems('one', 'two', 'three');
    items[1]!.disabled = true;
    const focus = vi.fn<(item: Item) => void>();
    const { group } = createGroup(items, { focus });

    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true });
    expect(group.handleKeydown(event, items[0]!)).toBe(true);
    expect(focus).toHaveBeenCalledWith(items[2]);
    expect(event.defaultPrevented).toBe(true);

    const end = new KeyboardEvent('keydown', { key: 'End', cancelable: true });
    group.handleKeydown(end, items[2]!);
    expect(focus).toHaveBeenLastCalledWith(items[2]);

    const home = new KeyboardEvent('keydown', { key: 'Home', cancelable: true });
    group.handleKeydown(home, items[2]!);
    expect(focus).toHaveBeenLastCalledWith(items[0]);
  });

  it('ignores unsupported keys and foreign items', () => {
    const items = createItems('one');
    const focus = vi.fn<(item: Item) => void>();
    const { group } = createGroup(items, { focus });

    const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true });
    expect(group.handleKeydown(event, items[0]!)).toBe(false);
    expect(group.handleKeydown(new KeyboardEvent('keydown', { key: 'Home' }), null)).toBe(false);
    expect(focus).not.toHaveBeenCalled();
  });
});
