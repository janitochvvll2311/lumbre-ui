import { afterEach, describe, expect, it, vi } from 'vitest';
import './tabs.js';
import './tab.js';
import './tab-panel.js';
import type { LmTabs } from './tabs.js';
import type { LmTab } from './tab.js';
import type { LmTabPanel } from './tab-panel.js';

function createTabs(): { tabs: LmTabs; tabItems: LmTab[]; panels: LmTabPanel[] } {
  const tabs = document.createElement('lm-tabs') as LmTabs;
  tabs.innerHTML = `
    <lm-tab name="one">One</lm-tab>
    <lm-tab name="two">Two</lm-tab>
    <lm-tab name="three" disabled>Three</lm-tab>
    <lm-tab-panel slot="panel" name="one">First</lm-tab-panel>
    <lm-tab-panel slot="panel" name="two">Second</lm-tab-panel>
    <lm-tab-panel slot="panel" name="three">Third</lm-tab-panel>
  `;
  document.body.append(tabs);
  return {
    tabs,
    tabItems: [...tabs.querySelectorAll('lm-tab')] as LmTab[],
    panels: [...tabs.querySelectorAll('lm-tab-panel')] as LmTabPanel[],
  };
}

async function settle(tabs: LmTabs, tabItems: LmTab[], panels: LmTabPanel[]): Promise<void> {
  await tabs.updateComplete;
  await tabs.updateComplete;
  await Promise.all([...tabItems, ...panels].map((element) => element.updateComplete));
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-tabs', () => {
  it('selects the first enabled tab and wires ARIA', async () => {
    const { tabs, tabItems, panels } = createTabs();
    await settle(tabs, tabItems, panels);

    expect(tabs.selected).toBe('one');
    expect(tabs.shadowRoot?.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe(
      'Tabs',
    );
    expect(tabItems[0]?.getAttribute('role')).toBe('tab');
    expect(tabItems[0]?.getAttribute('aria-selected')).toBe('true');
    expect(tabItems[0]?.tabIndex).toBe(0);
    expect(tabItems[1]?.tabIndex).toBe(-1);
    expect(tabItems[0]?.getAttribute('aria-controls')).toBe(panels[0]?.id);
    expect(panels[0]?.getAttribute('role')).toBe('tabpanel');
    expect(panels[0]?.getAttribute('aria-labelledby')).toBe(tabItems[0]?.id);
    expect(panels[0]?.hasAttribute('hidden')).toBe(false);
    expect(panels[1]?.hasAttribute('hidden')).toBe(true);
  });

  it('selects a tab, updates panels and emits lm-change', async () => {
    const { tabs, tabItems, panels } = createTabs();
    await settle(tabs, tabItems, panels);
    const onChange = vi.fn();
    tabs.addEventListener('lm-change', onChange);

    tabItems[1]!.click();
    await settle(tabs, tabItems, panels);

    expect(tabs.selected).toBe('two');
    expect(tabItems[1]?.getAttribute('aria-selected')).toBe('true');
    expect(tabItems[0]?.getAttribute('aria-selected')).toBe('false');
    expect(panels[0]?.hasAttribute('hidden')).toBe(true);
    expect(panels[1]?.hasAttribute('hidden')).toBe(false);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { name: 'two', previous: 'one' } }),
    );
  });

  it('does not select a disabled tab', async () => {
    const { tabs, tabItems, panels } = createTabs();
    await settle(tabs, tabItems, panels);

    tabItems[2]!.click();
    tabs.select('three');
    await settle(tabs, tabItems, panels);

    expect(tabs.selected).toBe('one');
  });

  it('moves and selects with Arrow, Home and End', async () => {
    const { tabs, tabItems, panels } = createTabs();
    await settle(tabs, tabItems, panels);
    tabItems[0]!.focus();

    const press = (tab: LmTab, key: string) =>
      tab.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true }));

    press(tabItems[0]!, 'ArrowRight');
    await settle(tabs, tabItems, panels);
    expect(tabs.selected).toBe('two');
    expect(document.activeElement).toBe(tabItems[1]);

    press(tabItems[1]!, 'Home');
    await settle(tabs, tabItems, panels);
    expect(tabs.selected).toBe('one');
    expect(document.activeElement).toBe(tabItems[0]);

    press(tabItems[0]!, 'End');
    await settle(tabs, tabItems, panels);
    expect(tabs.selected).toBe('two');
    expect(document.activeElement).toBe(tabItems[1]);
  });

  it('updates when selected changes externally', async () => {
    const { tabs, tabItems, panels } = createTabs();
    await settle(tabs, tabItems, panels);

    tabs.selected = 'two';
    await settle(tabs, tabItems, panels);

    expect(tabItems[1]?.selected).toBe(true);
    expect(panels[1]?.selected).toBe(true);
  });

  it('materializes a lazy panel only on first activation', async () => {
    const tabs = document.createElement('lm-tabs') as LmTabs;
    tabs.innerHTML = `
      <lm-tab name="first">First</lm-tab>
      <lm-tab name="lazy">Lazy</lm-tab>
      <lm-tab-panel slot="panel" name="first">First panel</lm-tab-panel>
      <lm-tab-panel slot="panel" name="lazy" lazy>
        <template><p class="lazy-body">Heavy content</p></template>
      </lm-tab-panel>
    `;
    document.body.append(tabs);
    const tabItems = [...tabs.querySelectorAll('lm-tab')] as LmTab[];
    const panels = [...tabs.querySelectorAll('lm-tab-panel')] as LmTabPanel[];
    await settle(tabs, tabItems, panels);

    expect(tabs.querySelector('.lazy-body')).toBeNull();
    expect(tabs.querySelector('template')).not.toBeNull();

    tabs.select('lazy');
    await settle(tabs, tabItems, panels);

    expect(tabs.querySelector('.lazy-body')?.textContent).toBe('Heavy content');
    expect(tabs.querySelector('template')).toBeNull();

    const content = tabs.querySelector('.lazy-body');
    tabs.select('first');
    await settle(tabs, tabItems, panels);
    tabs.select('lazy');
    await settle(tabs, tabItems, panels);
    expect(tabs.querySelector('.lazy-body')).toBe(content);
  });
});
