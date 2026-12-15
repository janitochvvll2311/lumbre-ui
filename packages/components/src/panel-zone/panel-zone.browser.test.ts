import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../panel/panel.js';
import './panel-zone.js';
import type { LmPanel } from '../panel/panel.js';
import type { LmPanelZone } from './panel-zone.js';
import { panelZoneStyles } from './panel-zone.styles.js';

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
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  it('renders the label as a small heading on its own row above the tab strip', async () => {
    const { zone, panels } = createZone();
    zone.label = 'Explorer';
    await settle(zone, panels);
    const heading = zone.shadowRoot?.querySelector<HTMLElement>('[part~="heading"]');
    const tabStrip = zone.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    if (!heading || !tabStrip) throw new Error('Missing heading or tab strip');

    const headingRect = heading.getBoundingClientRect();
    const stripRect = tabStrip.getBoundingClientRect();
    const zoneRect = zone.getBoundingClientRect();
    const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);

    expect(heading.textContent?.trim()).toBe('Explorer');
    expect(headingRect.left).toBeCloseTo(zoneRect.left, 0);
    expect(headingRect.width).toBeCloseTo(zoneRect.width, 0);
    expect(headingRect.height).toBeGreaterThan(0);
    expect(stripRect.top).toBeCloseTo(headingRect.bottom, 0);
    expect(parseFloat(getComputedStyle(heading).fontSize)).toBeCloseTo(rootSize * 0.75, 1);
  });

  it('points the section chevron right when collapsed and down when expanded', async () => {
    const { zone, panels } = createZone();
    zone.collapsible = true;
    zone.style.setProperty('--lm-duration-fast', '0s');
    await settle(zone, panels);
    const chevron = zone.shadowRoot?.querySelector<HTMLElement>('.chevron');
    if (!chevron) throw new Error('Missing chevron');

    const angle = (): number => {
      const values = getComputedStyle(chevron).transform.match(/matrix\(([^)]+)\)/)?.[1];
      const [a = 1, b = 0] = (values ?? '').split(',').map(Number);
      return Math.round((Math.atan2(b, a) * 180) / Math.PI);
    };

    expect(angle()).toBe(45);
    zone.collapsed = true;
    await settle(zone, panels);
    expect(angle()).toBe(-45);
  });

  it('scales the empty indicator with the panel area and keeps it centered', async () => {
    const createEmptyZone = (blockSize: number): LmPanelZone => {
      const zone = document.createElement('lm-panel-zone') as LmPanelZone;
      zone.name = `empty-${blockSize}`;
      zone.label = 'Empty';
      zone.style.cssText = `inline-size: 360px; block-size: ${blockSize}px; margin-block-end: 16px`;
      document.body.append(zone);
      return zone;
    };
    const small = createEmptyZone(220);
    const large = createEmptyZone(520);
    await Promise.all([small.updateComplete, large.updateComplete]);
    await new Promise((resolve) => requestAnimationFrame(resolve));

    const iconOf = (zone: LmPanelZone): HTMLElement => {
      const icon = zone.shadowRoot?.querySelector<HTMLElement>('[part~="empty"]');
      if (!icon) throw new Error('Missing empty indicator');
      return icon;
    };
    const contentOf = (zone: LmPanelZone): HTMLElement => {
      const content = zone.shadowRoot?.querySelector<HTMLElement>('[part~="panels"]');
      if (!content) throw new Error('Missing panel area');
      return content;
    };

    const smallRect = iconOf(small).getBoundingClientRect();
    const largeRect = iconOf(large).getBoundingClientRect();

    expect(smallRect.height).toBeGreaterThan(24);
    expect(largeRect.height).toBeGreaterThan(smallRect.height);
    expect(largeRect.height).toBeLessThanOrEqual(64.5);

    for (const zone of [small, large]) {
      const icon = iconOf(zone).getBoundingClientRect();
      const content = contentOf(zone).getBoundingClientRect();
      expect(icon.left + icon.width / 2).toBeCloseTo(content.left + content.width / 2, 0);
      expect(icon.top + icon.height / 2).toBeCloseTo(content.top + content.height / 2, 0);
    }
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

  it('updates localized labels and supports RTL, mobile and forced-colors/reduced-motion CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const { zone, panels } = createZone('zone');
    zone.label = '';
    zone.collapsible = true;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await settle(zone, panels);

    expect(zone.shadowRoot?.querySelector('[role="tablist"]')?.getAttribute('aria-label')).toBe(
      'Paneles',
    );
    expect(zone.shadowRoot?.querySelector('[part~="collapse"]')?.getAttribute('aria-label')).toBe(
      'Contraer',
    );
    expect(
      zone.shadowRoot?.querySelector('[part~="resize-handle"]')?.getAttribute('aria-label'),
    ).toBe('Redimensionar paneles');
    expect(zone.matches(':dir(rtl)')).toBe(true);
    expect(zone.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    zone.collapsed = true;
    await settle(zone, panels);
    expect(zone.shadowRoot?.querySelector('[part~="collapse"]')?.getAttribute('aria-label')).toBe(
      'Expandir',
    );

    const styles = panelZoneStyles.cssText;
    expect(styles).toContain('padding-inline');
    expect(styles).toContain('border-inline-end');
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).not.toContain('animation:');

    const main = document.createElement('main');
    document.body.append(main);
    main.append(zone);
    await settle(zone, panels);
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
