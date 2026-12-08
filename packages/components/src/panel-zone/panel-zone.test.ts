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

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel-zone', () => {
  it('selects the first tab and coordinates panel mode', async () => {
    const { zone, panels } = createZone();
    await zone.updateComplete;

    expect(zone.selected).toBe('properties');
    expect(
      zone.shadowRoot?.querySelector('lm-tabs')?.shadowRoot?.querySelector('[role="tablist"]'),
    ).not.toBeNull();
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
});
