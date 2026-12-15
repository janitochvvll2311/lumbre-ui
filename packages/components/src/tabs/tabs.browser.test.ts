import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './tabs.js';
import './tab.js';
import '../panel/panel.js';
import type { LmTabs } from './tabs.js';
import type { LmTab } from './tab.js';
import type { LmPanel } from '../panel/panel.js';
import { tabStyles, tabsStyles } from './tabs.styles.js';

let lazyProbeConnections = 0;

class LazyProbe extends HTMLElement {
  connectedCallback(): void {
    lazyProbeConnections += 1;
  }
}

if (!customElements.get('lm-lazy-test-probe')) {
  customElements.define('lm-lazy-test-probe', LazyProbe);
}

function createTabs(): { tabs: LmTabs; tabItems: LmTab[]; panels: LmPanel[] } {
  const main = document.createElement('main');
  const tabs = document.createElement('lm-tabs') as LmTabs;
  tabs.innerHTML = `
    <lm-tab name="one">One</lm-tab>
    <lm-tab name="two">Two</lm-tab>
    <lm-tab name="three">Three</lm-tab>
    <lm-panel slot="panel" name="one"><p>First panel</p></lm-panel>
    <lm-panel slot="panel" name="two"><p>Second panel</p></lm-panel>
    <lm-panel slot="panel" name="three"><p>Third panel</p></lm-panel>
  `;
  main.append(tabs);
  document.body.append(main);
  return {
    tabs,
    tabItems: [...tabs.querySelectorAll('lm-tab')] as LmTab[],
    panels: [...tabs.querySelectorAll('lm-panel')] as LmPanel[],
  };
}

async function settle(tabs: LmTabs, tabItems: LmTab[], panels: LmPanel[]): Promise<void> {
  await tabs.updateComplete;
  await tabs.updateComplete;
  await Promise.all([...tabItems, ...panels].map((element) => element.updateComplete));
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-tabs in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const { tabs, tabItems, panels } = createTabs();
    tabItems[0]!.closable = true;
    await settle(tabs, tabItems, panels);

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await tabs.updateComplete;
      await expectAxeClean();
    }
  });

  it('navigates with the keyboard and toggles panels', async () => {
    const { tabs, tabItems, panels } = createTabs();
    await settle(tabs, tabItems, panels);

    tabItems[0]!.focus();
    await userEvent.keyboard('{ArrowRight}');
    await settle(tabs, tabItems, panels);

    expect(tabs.selected).toBe('two');
    expect(document.activeElement).toBe(tabItems[1]);
    expect(panels[0]?.hasAttribute('hidden')).toBe(true);
    expect(panels[1]?.hasAttribute('hidden')).toBe(false);
    expect(getComputedStyle(panels[0]!).display).toBe('none');

    await userEvent.keyboard('{End}');
    await settle(tabs, tabItems, panels);
    expect(tabs.selected).toBe('three');
    expect(document.activeElement).toBe(tabItems[2]);

    await userEvent.keyboard('{Home}');
    await settle(tabs, tabItems, panels);
    expect(tabs.selected).toBe('one');
  });

  it('scrolls horizontally instead of wrapping', async () => {
    const { tabs } = createTabs();
    await tabs.updateComplete;
    await tabs.updateComplete;

    const tablist = tabs.shadowRoot?.querySelector<HTMLElement>('[part="tablist"]');
    const viewport =
      tablist instanceof HTMLElement && tablist.shadowRoot
        ? tablist.shadowRoot.querySelector<HTMLElement>('[part="viewport"]')
        : null;
    const track = tabs.shadowRoot?.querySelector<HTMLElement>('[part="tablist-track"]');
    expect(tablist?.localName).toBe('lm-scrollbar');
    expect(viewport && getComputedStyle(viewport).overflowX).toBe('auto');
    expect(viewport && getComputedStyle(viewport).overflowY).toBe('hidden');
    expect(track && getComputedStyle(track).flexWrap).toBe('nowrap');
  });

  it('accepts arbitrary content in a tab', async () => {
    const { tabs, tabItems, panels } = createTabs();
    tabItems[0]!.innerHTML =
      '<span data-media>★</span><strong>Account</strong><span data-count>3</span>';
    await settle(tabs, tabItems, panels);

    expect(tabItems[0]!.querySelector('[data-media]')).not.toBeNull();
    expect(tabItems[0]!.querySelector('[data-count]')?.textContent).toBe('3');
    expect(tabItems[0]!.textContent).toContain('Account');
  });

  it('defers lazy panel content until first activation', async () => {
    lazyProbeConnections = 0;
    const tabs = document.createElement('lm-tabs') as LmTabs;
    tabs.innerHTML = `
      <lm-tab name="first">First</lm-tab>
      <lm-tab name="lazy">Lazy</lm-tab>
      <lm-panel slot="panel" name="first">First panel</lm-panel>
      <lm-panel slot="panel" name="lazy" lazy>
        <template><lm-lazy-test-probe></lm-lazy-test-probe></template>
      </lm-panel>
    `;
    document.body.append(tabs);
    const tabItems = [...tabs.querySelectorAll('lm-tab')] as LmTab[];
    const panels = [...tabs.querySelectorAll('lm-panel')] as LmPanel[];
    await settle(tabs, tabItems, panels);

    expect(lazyProbeConnections).toBe(0);
    expect(tabs.querySelector('lm-lazy-test-probe')).toBeNull();

    tabs.select('lazy');
    await settle(tabs, tabItems, panels);

    expect(lazyProbeConnections).toBe(1);
    expect(tabs.querySelector('lm-lazy-test-probe')).not.toBeNull();
  });

  it('supports adding, removing and reordering tabs at runtime', async () => {
    const { tabs, tabItems, panels } = createTabs();
    await settle(tabs, tabItems, panels);

    const tab = document.createElement('lm-tab') as LmTab;
    tab.name = 'four';
    tab.textContent = 'Four';
    const panel = document.createElement('lm-panel') as LmPanel;
    panel.slot = 'panel';
    panel.name = 'four';
    panel.textContent = 'Fourth panel';
    tabs.append(tab, panel);

    await tabs.updateComplete;
    await tabs.updateComplete;
    await Promise.all([tab.updateComplete, panel.updateComplete]);
    expect(tabs.tabs.map((item) => item.name)).toEqual(['one', 'two', 'three', 'four']);
    expect(tabs.panels).toHaveLength(4);

    tabs.select('four');
    await tabs.updateComplete;
    expect(panel.hidden).toBe(false);

    tab.remove();
    panel.remove();
    await tabs.updateComplete;
    await tabs.updateComplete;
    expect(tabs.tabs.map((item) => item.name)).toEqual(['one', 'two', 'three']);
    expect(tabs.selected).toBe('one');

    tabs.insertBefore(tabs.tabs[2]!, tabs.tabs[0]!);
    await tabs.updateComplete;
    await tabs.updateComplete;
    expect(tabs.tabs.map((item) => item.name)).toEqual(['three', 'one', 'two']);
  });

  it('emits lm-close from a closable tab without selecting it', async () => {
    const { tabs, tabItems, panels } = createTabs();
    tabItems[0]!.closable = true;
    await settle(tabs, tabItems, panels);

    const onClose = vi.fn();
    tabs.addEventListener('lm-close', onClose);
    const close = tabItems[0]!.shadowRoot?.querySelector<HTMLElement>('[part="close"]');
    close?.click();
    await tabs.updateComplete;

    expect(tabs.selected).toBe('one');
    expect((onClose.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ name: 'one' });

    tabItems[0]!.focus();
    await userEvent.keyboard('{Delete}');
    expect((onClose.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ name: 'one' });
  });

  it('auto-scrolls while dragging a tab toward the start', async () => {
    const main = document.createElement('main');
    const tabs = document.createElement('lm-tabs') as LmTabs;
    tabs.reorderable = true;
    tabs.style.cssText = 'display:block;inline-size:16rem';
    for (let index = 0; index < 20; index += 1) {
      const tab = document.createElement('lm-tab');
      tab.name = `tab-${index}`;
      tab.textContent = `Tab ${index}`;
      tabs.append(tab);
    }
    main.append(tabs);
    document.body.append(main);
    await tabs.updateComplete;
    await Promise.all(tabs.tabs.map((tab) => tab.updateComplete));

    const scrollbar = tabs.shadowRoot?.querySelector('lm-scrollbar');
    const viewport = scrollbar?.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]');
    if (!viewport) throw new Error('Missing tab scroll viewport');
    viewport.scrollLeft = viewport.scrollWidth;

    const last = tabs.tabs[19]!;
    const handle = last.shadowRoot?.querySelector<HTMLElement>('[part~="drag-handle"]');
    if (!handle) throw new Error('Missing drag handle');
    const start = last.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: start.left + start.width / 2,
        clientY: start.top + start.height / 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: bounds.left + 4,
        clientY: bounds.top + bounds.height / 2,
      }),
    );

    const before = viewport.scrollLeft;
    await new Promise((resolve) => setTimeout(resolve, 300));
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(viewport.scrollLeft).toBeLessThan(before);
    expect(tabs.tabs.indexOf(last)).toBeLessThan(19);
  });

  it('reorders tabs with pointer drag and emits lm-reorder', async () => {
    const { tabs, tabItems, panels } = createTabs();
    tabs.reorderable = true;
    await settle(tabs, tabItems, panels);

    const onReorder = vi.fn();
    tabs.addEventListener('lm-reorder', onReorder);
    const from = tabItems[0]!.getBoundingClientRect();
    const to = tabItems[2]!.getBoundingClientRect();
    const handle = tabItems[0]!.shadowRoot?.querySelector<HTMLElement>('[part~="drag-handle"]');
    if (!handle) throw new Error('Missing drag handle');

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: from.left + 4,
        clientY: from.top + from.height / 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: to.right - 4,
        clientY: to.top + to.height / 2,
      }),
    );

    const animations = tabs.tabs
      .filter((tab) => tab !== tabItems[0])
      .flatMap((tab) => tab.getAnimations());
    expect(animations.length).toBeGreaterThan(0);
    expect(tabItems[0]!.getAnimations().length).toBe(0);

    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await tabs.updateComplete;

    expect(tabs.tabs.map((tab) => tab.name)).toEqual(['two', 'three', 'one']);
    expect((onReorder.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      name: 'one',
      from: 0,
      to: 2,
    });
  });

  it('updates localized labels and supports RTL, mobile, tab states and forced colors', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const { tabs, tabItems, panels } = createTabs();
    await settle(tabs, tabItems, panels);
    tabs.label = '';
    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await settle(tabs, tabItems, panels);

    expect(tabs.shadowRoot?.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe(
      'Pestañas',
    );
    tabItems[0]!.closable = true;
    tabItems[2]!.disabled = true;
    await settle(tabs, tabItems, panels);

    expect(tabItems[0]!.getAttribute('role')).toBe('tab');
    expect(tabItems[0]!.getAttribute('aria-selected')).toBe('true');
    expect(tabItems[2]!.getAttribute('aria-disabled')).toBe('true');
    expect(tabItems[2]!.tabIndex).toBe(-1);
    expect(
      tabItems[0]!.shadowRoot?.querySelector('[part="close"]')?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(tabs.matches(':dir(rtl)')).toBe(true);
    expect(tabs.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = `${tabsStyles.cssText}\n${tabStyles.cssText}`;
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('Highlight');
    expect(styles).toContain('HighlightText');
    expect(styles).toContain('GrayText');
    expect(styles).toContain('CanvasText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
