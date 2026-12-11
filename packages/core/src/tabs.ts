import { createId } from './id.js';

export interface TabsItem {
  /** Stable name matched with the panel. */
  name: string;
  /** Element id, generated when missing. */
  id: string;
  /** Whether this tab is the selected one. */
  selected: boolean;
  /** Prevents selection and focus navigation. */
  disabled: boolean;
  /** Id of the controlled panel. */
  controls: string;
  /** Focuses the tab element. */
  focus?: () => void;
}

export interface TabsPanelItem {
  /** Stable name matched with the tab. */
  name: string;
  /** Element id, generated when missing. */
  id: string;
}

export interface TabsControllerOptions<Tab extends TabsItem, Panel extends TabsPanelItem> {
  /** Host used to read direction for RTL navigation. */
  host: HTMLElement;
  /** Tabs in DOM order. */
  tabs: () => readonly Tab[];
  /** Panels in DOM order. */
  panels: () => readonly Panel[];
  /** Currently selected tab name. */
  selected: () => string;
  /** Selects a tab. Called by click and keyboard navigation. */
  select: (name: string, previous: string) => void;
  /** Focuses a tab. Defaults to `tab.focus()`. */
  focus?: (tab: Tab) => void;
  /** Scrolls a tab into view after keyboard navigation. */
  scrollIntoView?: (tab: Tab) => void;
  /** Host-specific tab wiring after ids, controls and selection are set. */
  syncTab?: (tab: Tab, panel: Panel | undefined, selected: boolean) => void;
  /** Host-specific panel wiring after ids and selection are set. */
  syncPanel?: (panel: Panel, tab: Tab | undefined, selected: boolean) => void;
}

/**
 * Shared tab selection, ARIA wiring and roving keyboard navigation.
 *
 * The host owns the tab and panel elements, their DOM placement and any layout
 * around them. The controller only pairs items by `name`, generates missing
 * ids, keeps `aria-controls` and `selected` in sync, and moves selection with
 * Arrow/Home/End. It works for `lm-tabs` and for panel zones that render their
 * own tab strip.
 */
export class TabsController<Tab extends TabsItem, Panel extends TabsPanelItem> {
  private readonly options: TabsControllerOptions<Tab, Panel>;

  constructor(options: TabsControllerOptions<Tab, Panel>) {
    this.options = options;
  }

  /** Tabs that can receive focus, in DOM order. */
  get enabledTabs(): Tab[] {
    return this.options.tabs().filter((tab) => !tab.disabled);
  }

  /** Panel matched to a tab by name. */
  panelFor(tab: Tab): Panel | undefined {
    return this.options.panels().find((panel) => panel.name === tab.name);
  }

  /**
   * Returns the selected name when it points to an enabled tab.
   * Otherwise returns the first enabled tab or an empty string.
   */
  resolveSelected(): string {
    const tabs = this.options.tabs();
    const selected = this.options.selected();
    if (tabs.some((tab) => tab.name === selected && !tab.disabled)) return selected;
    return tabs.find((tab) => !tab.disabled)?.name ?? '';
  }

  /**
   * Wires ids, `aria-controls` and selection between tabs and panels.
   * Returns the selection that was applied.
   */
  sync(selected = this.resolveSelected()): string {
    const tabs = this.options.tabs();
    const panels = this.options.panels();

    for (const tab of tabs) {
      const panel = panels.find((candidate) => candidate.name === tab.name);
      if (!tab.id) tab.id = createId('lm-tab');
      if (panel && !panel.id) panel.id = createId('lm-panel');
      tab.controls = panel?.id ?? '';
      tab.selected = tab.name === selected;
      this.options.syncTab?.(tab, panel, tab.selected);
    }

    for (const panel of panels) {
      const tab = tabs.find((candidate) => candidate.name === panel.name);
      this.options.syncPanel?.(panel, tab, tab?.selected === true);
    }

    return selected;
  }

  /** Selects a tab by name, ignoring disabled or unknown tabs. */
  select(name: string): boolean {
    const tab = this.options.tabs().find((candidate) => candidate.name === name);
    if (!tab || tab.disabled) return false;
    const previous = this.options.selected();
    if (previous === name) return false;
    this.options.select(name, previous);
    return true;
  }

  takeFocus(tab: Tab): void {
    if (this.options.focus) this.options.focus(tab);
    else tab.focus?.();
    this.options.scrollIntoView?.(tab);
  }

  /**
   * Handles Enter/Space and Arrow/Home/End for the tab under the event.
   * Returns whether the event was handled.
   */
  handleKeydown(event: KeyboardEvent, current: Tab | null): boolean {
    if (!current || current.disabled) return false;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.select(current.name);
      return true;
    }

    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(event.key)) return false;

    const enabled = this.enabledTabs;
    if (enabled.length === 0) return false;
    const index = enabled.indexOf(current);
    if (index < 0) return false;

    const rtl = getComputedStyle(this.options.host).direction === 'rtl';
    const forward = event.key === 'ArrowRight' ? !rtl : event.key === 'ArrowLeft' ? rtl : false;
    const next =
      event.key === 'Home'
        ? enabled[0]
        : event.key === 'End'
          ? enabled[enabled.length - 1]
          : forward
            ? enabled[(index + 1) % enabled.length]
            : enabled[(index - 1 + enabled.length) % enabled.length];
    if (!next) return false;

    event.preventDefault();
    this.select(next.name);
    this.takeFocus(next);
    return true;
  }
}
