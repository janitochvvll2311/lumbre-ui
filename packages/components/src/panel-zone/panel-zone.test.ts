import { afterEach, describe, expect, it, vi } from 'vitest';
import '../panel/panel.js';
import './panel-zone.js';
import type { LmPanel } from '../panel/panel.js';
import type { LmPanelZone } from './panel-zone.js';

function createZone(layout: 'tabs' | 'stack' = 'tabs'): {
  zone: LmPanelZone;
  panels: LmPanel[];
} {
  const zone = document.createElement('lm-panel-zone') as LmPanelZone;
  zone.name = 'inspector';
  zone.layout = layout;
  zone.innerHTML = `
    <lm-panel name="properties" heading="Properties"><p>Props</p></lm-panel>
    <lm-panel name="styles" heading="Styles" closable><p>Styles</p></lm-panel>
    <lm-panel name="history" heading="History"><p>History</p></lm-panel>
  `;
  document.body.append(zone);
  return {
    zone,
    panels: [...zone.querySelectorAll('lm-panel')],
  };
}

function createStackZone(single = false): {
  zone: LmPanelZone;
  panels: LmPanel[];
} {
  const zone = document.createElement('lm-panel-zone') as LmPanelZone;
  zone.name = 'stack';
  zone.layout = 'stack';
  zone.single = single;
  zone.innerHTML = `
    <lm-panel name="properties" heading="Properties" collapsible><p>Props</p></lm-panel>
    <lm-panel name="styles" heading="Styles" collapsible><p>Styles</p></lm-panel>
    <lm-panel name="history" heading="History" collapsible><p>History</p></lm-panel>
  `;
  document.body.append(zone);
  return {
    zone,
    panels: [...zone.querySelectorAll('lm-panel')],
  };
}

function createTwoPanelStackZone(): {
  zone: LmPanelZone;
  panels: LmPanel[];
} {
  const zone = document.createElement('lm-panel-zone') as LmPanelZone;
  zone.name = 'resizable-stack';
  zone.layout = 'stack';
  zone.innerHTML = `
    <lm-panel name="first" heading="First" collapsible><p>First</p></lm-panel>
    <lm-panel name="second" heading="Second" collapsible><p>Second</p></lm-panel>
  `;
  document.body.append(zone);
  return { zone, panels: [...zone.querySelectorAll('lm-panel')] };
}

async function settle(zone: LmPanelZone, panels: LmPanel[]): Promise<void> {
  await zone.updateComplete;
  await Promise.all(panels.map((panel) => panel.updateComplete));
  await Promise.resolve();
  await Promise.all(panels.map((panel) => panel.updateComplete));
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel-zone', () => {
  it('selects the first tab and coordinates panel mode', async () => {
    const { zone, panels } = createZone();
    await zone.updateComplete;

    expect(zone.selected).toBe('properties');
    expect(zone.shadowRoot?.querySelector('[part~="tablist-track"]')).not.toBeNull();
    expect(zone.tabElements).toHaveLength(3);
    expect(panels[0]?.panelMode).toBe('tab');
    expect(panels[0]?.selected).toBe(true);
    expect(panels[1]?.selected).toBe(false);
    expect(panels[0]?.hasAttribute('hidden')).toBe(false);
    expect(panels[1]?.hasAttribute('hidden')).toBe(true);
  });

  it('selects with click and keyboard roving focus', async () => {
    const { zone } = createZone();
    await zone.updateComplete;
    const onSelect = vi.fn();
    zone.addEventListener('lm-zone-select', onSelect);
    const tabs = [...zone.shadowRoot!.querySelectorAll<HTMLElement>('lm-tab[role="tab"]')];

    tabs[1]?.click();
    await zone.updateComplete;
    expect(zone.selected).toBe('styles');
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { name: 'styles', previous: 'properties' } }),
    );

    tabs[0]?.focus();
    tabs[0]?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }),
    );
    await zone.updateComplete;
    expect(zone.selected).toBe('styles');
  });

  it('stacks panels with their headers instead of tabs', async () => {
    const { zone, panels } = createZone('stack');
    await zone.updateComplete;

    expect(zone.shadowRoot?.querySelector('[role="tablist"]')).toBeNull();
    expect(panels[0]?.panelMode).toBe('stack');
    expect(panels[0]?.selected).toBe(true);
    expect(panels[0]?.shadowRoot?.querySelector('[part~="header"]')).not.toBeNull();
  });

  it('removes a panel after its tab close control', async () => {
    const { zone, panels } = createZone();
    await zone.updateComplete;
    const onClose = vi.fn();
    zone.addEventListener('lm-panel-close', onClose);

    const tab = zone.shadowRoot?.querySelectorAll<HTMLElement>('lm-tab')[1];
    if (!tab) throw new Error('Missing tab');
    await (tab as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    tab.shadowRoot?.querySelector<HTMLElement>('[part~="close"]')?.click();
    await Promise.resolve();
    await zone.updateComplete;

    expect(onClose).toHaveBeenCalledOnce();
    const event = onClose.mock.calls[0]?.[0] as CustomEvent;
    expect(event.detail).toEqual({ name: panels[1]?.name });
    expect(event.cancelable).toBe(false);
    expect(panels[1]?.isConnected).toBe(false);
    expect(zone.panels).toHaveLength(2);
  });

  it('removes a panel that emits a pure close event', async () => {
    const { zone, panels } = createZone();
    await zone.updateComplete;
    const panel = panels[1]!;

    panel.dispatchEvent(
      new CustomEvent('lm-panel-close', {
        detail: { name: panel.name },
        bubbles: true,
        composed: true,
      }),
    );
    await Promise.resolve();
    await zone.updateComplete;

    expect(panel.isConnected).toBe(false);
    expect(zone.panels).toHaveLength(2);
  });

  it('reorders panels inside the zone', async () => {
    const { zone } = createZone();
    await zone.updateComplete;

    const result = zone.reorderAt('properties', 1000, 0);
    await zone.updateComplete;

    expect(result).toEqual({ from: 0, to: 2 });
    expect(zone.panels.map((panel) => panel.name)).toEqual(['styles', 'history', 'properties']);
    expect(
      [...zone.shadowRoot!.querySelectorAll('lm-tab')].map((tab) => tab.getAttribute('name')),
    ).toEqual(['styles', 'history', 'properties']);
  });

  it('removes the tab element when its panel leaves the zone', async () => {
    const { zone } = createZone();
    await zone.updateComplete;
    zone.reorderAt('properties', 1000, 0);
    await zone.updateComplete;

    zone.querySelector('lm-panel[name="properties"]')?.remove();
    await zone.updateComplete;
    await Promise.resolve();

    expect(zone.panels.map((panel) => panel.name)).toEqual(['styles', 'history']);
    expect(
      [...zone.shadowRoot!.querySelectorAll('lm-tab')].map((tab) => tab.getAttribute('name')),
    ).toEqual(['styles', 'history']);
  });

  it('removes an empty auto-created zone', async () => {
    const { zone, panels } = createZone();
    zone.autoCreated = true;
    await zone.updateComplete;

    panels.forEach((panel) => panel.remove());
    await Promise.resolve();
    await Promise.resolve();

    expect(zone.isConnected).toBe(false);
  });

  it('keeps an empty zone that is not auto-created', async () => {
    const { zone, panels } = createZone();
    await zone.updateComplete;

    panels.forEach((panel) => panel.remove());
    await Promise.resolve();
    await Promise.resolve();

    expect(zone.isConnected).toBe(true);
  });

  it('allows several stack panels by default', async () => {
    const { zone, panels } = createStackZone();
    await settle(zone, panels);

    expect(panels.map((panel) => panel.collapsed)).toEqual([false, false, false]);
    for (const panel of panels) {
      expect(panel.shadowRoot?.querySelector('[part~="disclosure-trigger"]')).not.toBeNull();
    }
  });

  it('clears stack sizing when a panel leaves the zone', async () => {
    const { zone, panels } = createTwoPanelStackZone();
    await settle(zone, panels);
    const panel = panels[0]!;
    expect(panel.style.flex).not.toBe('');

    zone.releasePanel(panel.name);

    expect(panel.style.flex).toBe('');
    expect(panel.style.blockSize).toBe('');
    expect(panel.resizeHandle).toBe('');

    zone.append(panel);
    await settle(zone, panels);
    panel.remove();
    await settle(zone, panels);

    expect(panel.style.flex).toBe('');
    expect(panel.style.minBlockSize).toBe('');
    expect(panel.style.blockSize).toBe('');
    expect(panel.resizeHandle).toBe('');
  });

  it('clears stack sizing when switching to tabs', async () => {
    const { zone, panels } = createTwoPanelStackZone();
    await settle(zone, panels);
    expect(panels[0]?.resizeHandle).toBe('vertical');
    expect(panels[0]?.style.flex).not.toBe('');

    zone.layout = 'tabs';
    await settle(zone, panels);

    for (const panel of panels) {
      expect(panel.resizeHandle).toBe('');
      expect(panel.style.flex).toBe('');
    }
  });

  it('restricts stack to one panel with single', async () => {
    const { zone, panels } = createStackZone(true);
    await settle(zone, panels);

    expect(panels.map((panel) => panel.collapsed)).toEqual([false, true, true]);
  });

  it('collapses the previous stack panel when single mode expands another', async () => {
    const { zone, panels } = createStackZone(true);
    await settle(zone, panels);
    const trigger = panels[1]?.shadowRoot?.querySelector<HTMLButtonElement>(
      '[part~="disclosure-trigger"]',
    );
    if (!trigger) throw new Error('Missing disclosure trigger');

    trigger.click();
    await settle(zone, panels);

    expect(panels.map((panel) => panel.collapsed)).toEqual([true, false, true]);
    expect(zone.panels.map((panel) => panel.name)).toEqual(['properties', 'styles', 'history']);
  });

  it('moves focus between stack summaries with the keyboard', async () => {
    const { zone, panels } = createStackZone();
    await settle(zone, panels);
    const trigger = panels[0]?.shadowRoot?.querySelector<HTMLElement>(
      '[part~="disclosure-trigger"]',
    );
    if (!trigger) throw new Error('Missing trigger');
    const focusNext = vi.spyOn(panels[1]!, 'focusSummary');

    trigger.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );

    expect(focusNext).toHaveBeenCalledOnce();
  });

  it('resizes expanded stack panels and reports min/max limits', async () => {
    const { zone, panels } = createTwoPanelStackZone();
    await settle(zone, panels);
    panels[0]!.minSize = 40;
    panels[0]!.maxSize = 60;
    panels[1]!.minSize = 40;
    panels[1]!.maxSize = 60;
    await settle(zone, panels);

    expect(panels.map((panel) => panel.size)).toEqual([50, 50]);
    expect(panels[0]?.resizeHandle).toBe('vertical');
    expect(panels[1]?.resizeHandle).toBe('');

    const handle = panels[0]?.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing panel resize handle');
    const onLimit = vi.fn();
    zone.addEventListener('lm-panel-resize-limit', onLimit);

    for (let step = 0; step < 3; step += 1) {
      handle.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          shiftKey: true,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
    }

    expect(panels[0]?.size).toBe(60);
    expect(panels[1]?.size).toBe(40);
    expect(onLimit).toHaveBeenCalled();
    const details = onLimit.mock.calls.map((call) => (call[0] as CustomEvent).detail);
    const detail = details.find((candidate) => candidate.target === panels[0]);
    expect(detail).toMatchObject({
      target: panels[0],
      kind: 'panel',
      orientation: 'vertical',
      min: 40,
      max: 60,
      size: 60,
    });
    expect(detail.requested).toBeGreaterThan(60);
  });

  it('adopts rich panel header content into tabs and restores it', async () => {
    const { zone, panels } = createZone('tabs');
    const panel = panels[0]!;
    const header = document.createElement('strong');
    header.setAttribute('slot', 'header');
    header.textContent = 'Custom header';
    const icon = document.createElement('span');
    icon.setAttribute('slot', 'icon');
    icon.textContent = '★';
    const actions = document.createElement('span');
    actions.setAttribute('slot', 'actions');
    actions.textContent = '3';
    panel.append(header, icon, actions);
    await settle(zone, panels);

    const tab = zone.tabElements[0];
    if (!tab) throw new Error('Missing tab');
    expect(header.parentElement).toBe(tab);
    expect(header.hasAttribute('slot')).toBe(false);
    expect(icon.parentElement).toBe(tab);
    expect(actions.parentElement).toBe(tab);
    expect(tab.hasAttribute('data-has-icon')).toBe(true);
    expect(tab.hasAttribute('data-has-actions')).toBe(true);
    expect(tab.label).toBe('Custom header');

    zone.layout = 'stack';
    await settle(zone, panels);

    expect(header.parentElement).toBe(panel);
    expect(header.getAttribute('slot')).toBe('header');
    expect(icon.getAttribute('slot')).toBe('icon');
    expect(actions.getAttribute('slot')).toBe('actions');
  });

  it('reorders stack panels with Alt+Arrow when reorderable', async () => {
    const { zone, panels } = createStackZone();
    zone.reorderable = true;
    await settle(zone, panels);
    const onReorder = vi.fn();
    zone.addEventListener('lm-panel-reorder', onReorder);
    const trigger = panels[1]?.shadowRoot?.querySelector<HTMLElement>(
      '[part~="disclosure-trigger"]',
    );
    if (!trigger) throw new Error('Missing disclosure trigger');

    trigger.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowUp',
        altKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await settle(zone, panels);

    expect(zone.panels.map((panel) => panel.name)).toEqual(['styles', 'properties', 'history']);
    expect(onReorder).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: { name: 'styles', zone: 'stack', from: 1, to: 0 },
      }),
    );
  });

  it('reorders tabs with Alt+Arrow when reorderable', async () => {
    const { zone, panels } = createZone('tabs');
    zone.reorderable = true;
    await settle(zone, panels);
    const onReorder = vi.fn();
    zone.addEventListener('lm-panel-reorder', onReorder);
    const tab = zone.tabElements[0];
    if (!tab) throw new Error('Missing tab');

    tab.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        altKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await settle(zone, panels);

    expect(zone.panels.map((panel) => panel.name)).toEqual(['styles', 'properties', 'history']);
    expect(onReorder).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: { name: 'properties', zone: 'inspector', from: 0, to: 1 },
      }),
    );
  });
});
