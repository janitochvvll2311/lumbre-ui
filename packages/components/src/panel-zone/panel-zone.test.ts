import { afterEach, describe, expect, it, vi } from 'vitest';
import '../panel/panel.js';
import './panel-zone.js';
import type { LmPanel } from '../panel/panel.js';
import type { LmPanelZone } from './panel-zone.js';

function createZone(): {
  zone: LmPanelZone;
  panels: LmPanel[];
} {
  const zone = document.createElement('lm-panel-zone') as LmPanelZone;
  zone.name = 'inspector';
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

  it('renders the label as the default heading and accepts arbitrary slot content', async () => {
    const { zone, panels } = createZone();
    const heading = () => zone.shadowRoot?.querySelector<HTMLElement>('[part~="heading"]');
    const slot = () => zone.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="heading"]');

    await settle(zone, panels);
    expect(heading()?.hasAttribute('hidden')).toBe(true);

    zone.label = 'Explorer';
    await settle(zone, panels);

    expect(heading()?.hasAttribute('hidden')).toBe(false);
    expect(heading()?.textContent?.trim()).toBe('Explorer');
    expect(slot()?.assignedNodes({ flatten: true })).toHaveLength(0);
    expect(heading()?.nextElementSibling?.getAttribute('part')).toBe('chrome');
    expect(zone.shadowRoot?.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe(
      'Explorer',
    );

    const custom = document.createElement('span');
    custom.setAttribute('slot', 'heading');
    custom.textContent = 'Custom';
    zone.append(custom);
    await settle(zone, panels);
    await zone.updateComplete;

    expect(slot()?.assignedNodes({ flatten: true })).toEqual([custom]);
    expect(heading()?.textContent?.trim()).toBe('Explorer');
  });

  it('shows an empty indicator until the zone has panels', async () => {
    const { zone, panels } = createZone();
    await settle(zone, panels);
    const empty = () => zone.shadowRoot?.querySelector('[part~="empty"]');

    expect(empty()).toBeNull();

    panels.forEach((panel) => panel.remove());
    await settle(zone, zone.panels);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await zone.updateComplete;

    expect(empty()).not.toBeNull();
  });

  it('shows a slotted heading when the zone has no label', async () => {
    const { zone, panels } = createZone();
    const custom = document.createElement('span');
    custom.setAttribute('slot', 'heading');
    custom.textContent = 'Custom';
    zone.append(custom);
    await settle(zone, panels);
    await new Promise((resolve) => setTimeout(resolve, 0));
    await zone.updateComplete;

    const heading = zone.shadowRoot?.querySelector<HTMLElement>('[part~="heading"]');
    expect(heading?.hasAttribute('hidden')).toBe(false);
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

  it('adopts rich panel header content into tabs and restores it', async () => {
    const { zone, panels } = createZone();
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

    zone.releasePanel('properties');
    await settle(zone, panels);

    expect(header.parentElement).toBe(panel);
    expect(header.getAttribute('slot')).toBe('header');
    expect(icon.getAttribute('slot')).toBe('icon');
    expect(actions.getAttribute('slot')).toBe('actions');
  });

  it('keeps the generated tab icon stable across updates', async () => {
    const { zone, panels } = createZone();
    const panel = panels[0]!;
    panel.icon = 'search';
    await settle(zone, panels);

    const icon = zone.tabElements[0]?.querySelector<HTMLElement>(
      ':scope > lm-icon[data-lm-tab-icon]',
    );
    if (!icon) throw new Error('Missing generated icon');
    expect(icon.getAttribute('name')).toBe('search');

    zone.requestUpdate();
    await settle(zone, panels);

    const next = zone.tabElements[0]?.querySelector<HTMLElement>(
      ':scope > lm-icon[data-lm-tab-icon]',
    );
    expect(next).toBe(icon);
    expect(next?.isConnected).toBe(true);
    expect(next?.getAttribute('name')).toBe('search');

    panel.icon = 'folder';
    zone.requestUpdate();
    await settle(zone, panels);

    expect(
      zone.tabElements[0]?.querySelector<HTMLElement>(':scope > lm-icon[data-lm-tab-icon]'),
    ).toBe(icon);
    expect(icon.getAttribute('name')).toBe('folder');
  });

  it('emits when the panel count changes', async () => {
    const { zone, panels } = createZone();
    await settle(zone, panels);
    const onChange = vi.fn();
    zone.addEventListener('lm-zone-panels-change', onChange);

    panels[2]!.remove();
    await settle(zone, zone.panels);

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        detail: { name: 'inspector', count: 2, previous: 3 },
      }),
    );

    const added = document.createElement('lm-panel');
    added.name = 'extra';
    added.heading = 'Extra';
    zone.append(added);
    await settle(zone, zone.panels);

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        detail: { name: 'inspector', count: 3, previous: 2 },
      }),
    );
  });

  it('reorders tabs with Alt+Arrow when reorderable', async () => {
    const { zone, panels } = createZone();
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
