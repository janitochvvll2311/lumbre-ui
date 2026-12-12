import { describe, expect, it, vi } from 'vitest';
import { TabsController, type TabsItem, type TabsPanelItem } from './tabs.js';

interface Tab extends TabsItem {
  focus: () => void;
}

interface Panel extends TabsPanelItem {
  selected: boolean;
}

function createController(options: { selected?: string; disabled?: string[] } = {}) {
  const focus = vi.fn<() => void>();
  const select = vi.fn<(name: string, previous: string) => void>();
  const host = document.createElement('div');
  const tabs: Tab[] = ['one', 'two', 'three'].map((name) => ({
    name,
    id: '',
    selected: false,
    disabled: options.disabled?.includes(name) ?? false,
    controls: '',
    focus,
  }));
  const panels: Panel[] = ['one', 'two', 'three'].map((name) => ({
    name,
    id: '',
    selected: false,
  }));
  const controller = new TabsController<Tab, Panel>({
    host,
    tabs: () => tabs,
    panels: () => panels,
    selected: () => options.selected ?? 'one',
    select,
    focus,
    syncPanel: (panel, tab, selected) => {
      panel.selected = tab ? selected : false;
    },
  });
  return { controller, tabs, panels, focus, select, host };
}

describe('TabsController', () => {
  it('falls back to the first enabled tab', () => {
    const { controller } = createController({ selected: 'missing', disabled: ['one'] });
    expect(controller.resolveSelected()).toBe('two');
  });

  it('wires ids, controls and panel selection', () => {
    const { controller, tabs, panels } = createController({ selected: 'two' });

    controller.sync();

    expect(tabs[0]!.id).toMatch(/^lm-tab/);
    expect(panels[0]!.id).toMatch(/^lm-panel/);
    expect(tabs[0]!.controls).toBe(panels[0]!.id);
    expect(tabs.map((tab) => tab.selected)).toEqual([false, true, false]);
    expect(panels.map((panel) => panel.selected)).toEqual([false, true, false]);
  });

  it('selects with arrow keys and skips disabled tabs', () => {
    const { controller, tabs, select, focus } = createController();
    tabs[1]!.disabled = true;

    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    expect(controller.handleKeydown(event, tabs[0]!)).toBe(true);

    expect(select).toHaveBeenCalledWith('three', 'one');
    expect(focus).toHaveBeenCalledWith(tabs[2]);
    expect(event.defaultPrevented).toBe(true);
  });

  it('selects with Enter and ignores unknown or disabled tabs', () => {
    const { controller, tabs, select } = createController();
    tabs[1]!.disabled = true;

    expect(controller.handleKeydown(new KeyboardEvent('keydown', { key: 'Enter' }), tabs[1]!)).toBe(
      false,
    );
    expect(controller.select('missing')).toBe(false);
    expect(controller.select('one')).toBe(false);
    expect(select).not.toHaveBeenCalled();
  });

  it('handles Home and End', () => {
    const { controller, tabs, select } = createController({ selected: 'two' });

    controller.handleKeydown(new KeyboardEvent('keydown', { key: 'Home' }), tabs[1]!);
    expect(select).toHaveBeenLastCalledWith('one', 'two');

    controller.handleKeydown(new KeyboardEvent('keydown', { key: 'End' }), tabs[1]!);
    expect(select).toHaveBeenLastCalledWith('three', 'two');
  });
});
