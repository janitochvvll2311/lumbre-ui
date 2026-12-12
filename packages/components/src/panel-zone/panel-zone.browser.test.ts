import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../panel/panel.js';
import './panel-zone.js';
import type { LmPanel } from '../panel/panel.js';
import type { LmPanelZone } from './panel-zone.js';

function createZone(name = 'zone'): { zone: LmPanelZone; panels: LmPanel[] } {
  const zone = document.createElement('lm-panel-zone') as LmPanelZone;
  zone.name = name;
  zone.label = name;
  zone.style.cssText = 'inline-size: 360px; block-size: 320px';
  zone.innerHTML = `
    <lm-panel name="one" heading="One" closable>
      <div class="content-probe">One content</div>
    </lm-panel>
    <lm-panel name="two" heading="Two">
      <div class="content-probe">Two content</div>
    </lm-panel>
  `;
  document.body.append(zone);
  return { zone, panels: [...zone.querySelectorAll<LmPanel>('lm-panel')] };
}

async function settle(zone: LmPanelZone, panels: LmPanel[]): Promise<void> {
  await zone.updateComplete;
  await Promise.all(panels.map((panel) => panel.updateComplete));
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel-zone in the browser', () => {
  it('has no axe violations in expanded and collapsed sections', async () => {
    const main = document.createElement('main');
    main.innerHTML = `
      <lm-panel-zone name="tabs" label="Tabs zone" style="block-size: 12rem">
        <lm-panel name="one" heading="One" closable><p>One</p></lm-panel>
        <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="section" label="Section" collapsible collapsed style="block-size: 12rem">
        <lm-panel name="three" heading="Three" closable detachable>
          <span slot="actions">3</span>
          <p>Three</p>
        </lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(main);
    const zones = [...main.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    const panels = [...main.querySelectorAll<LmPanel>('lm-panel')];
    await Promise.all([...zones, ...panels].map((element) => element.updateComplete));

    await expectAxeClean();
  });

  it('keeps the tab strip and content on the same inline inset', async () => {
    const { zone, panels } = createZone();
    await settle(zone, panels);
    const tabStrip = zone.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    const content = zone.querySelector<HTMLElement>('.content-probe');
    if (!tabStrip || !content) throw new Error('Missing tab strip or content');

    const stripRect = tabStrip.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();
    const zoneRect = zone.getBoundingClientRect();

    expect(stripRect.height).toBeCloseTo(40, 0);
    expect(contentRect.left).toBeCloseTo(zoneRect.left + 8, 0);
    expect(contentRect.right).toBeLessThanOrEqual(zoneRect.right - 8);
  });

  it('toggles the section collapse control and emits both events', async () => {
    const { zone, panels } = createZone();
    zone.collapsible = true;
    await settle(zone, panels);
    const onRequest = vi.fn();
    const onCollapse = vi.fn();
    zone.addEventListener('lm-zone-collapse-request', onRequest);
    zone.addEventListener('lm-zone-collapse', onCollapse);
    const trigger = zone.shadowRoot?.querySelector<HTMLButtonElement>('[part~="collapse"]');
    const scroller = zone.shadowRoot?.querySelector<HTMLElement>('[part~="panels"]');
    if (!trigger || !scroller) throw new Error('Missing collapse control');

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    trigger.click();
    await settle(zone, panels);

    expect(zone.collapsed).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(scroller.hasAttribute('hidden')).toBe(true);
    expect(scroller.hasAttribute('inert')).toBe(true);
    expect(onRequest).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { name: 'zone', collapsed: true } }),
    );
    expect(onCollapse).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { name: 'zone', collapsed: true } }),
    );

    trigger.click();
    await settle(zone, panels);

    expect(zone.collapsed).toBe(false);
    expect(scroller.hasAttribute('hidden')).toBe(false);
    expect(scroller.hasAttribute('inert')).toBe(false);
  });

  it('lets a parent cancel the section collapse request', async () => {
    const { zone, panels } = createZone();
    zone.collapsible = true;
    await settle(zone, panels);
    zone.addEventListener('lm-zone-collapse-request', (event) => event.preventDefault());
    const trigger = zone.shadowRoot?.querySelector<HTMLButtonElement>('[part~="collapse"]');
    if (!trigger) throw new Error('Missing collapse control');

    trigger.click();
    await settle(zone, panels);

    expect(zone.collapsed).toBe(false);
  });
});
