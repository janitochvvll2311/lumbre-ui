import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../panel/panel.js';
import './panel-zone.js';
import type { LmPanel } from '../panel/panel.js';
import type { LmPanelZone } from './panel-zone.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel-zone in the browser', () => {
  it('has no axe violations in tabs and stack layouts', async () => {
    const main = document.createElement('main');
    main.innerHTML = `
      <lm-panel-zone name="tabs" label="Tabs zone" style="block-size: 12rem">
        <lm-panel name="one" heading="One" closable><p>One</p></lm-panel>
        <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="stack" label="Stack zone" layout="stack" style="block-size: 12rem">
        <lm-panel name="three" heading="Three" collapsible closable detachable>
          <button slot="actions" type="button">Pin</button>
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

  it('uses the same chrome height and content inset in tabs and stack', async () => {
    const createZone = (layout: 'tabs' | 'stack', name: string) => {
      const zone = document.createElement('lm-panel-zone') as LmPanelZone;
      zone.name = name;
      zone.label = name;
      zone.layout = layout;
      zone.style.cssText = 'inline-size: 360px; block-size: 320px';
      zone.innerHTML = `
        <lm-panel name="one" heading="One" closable>
          <div class="content-probe">One content</div>
        </lm-panel>
      `;
      return zone;
    };

    const tabs = createZone('tabs', 'tabs');
    const stack = createZone('stack', 'stack');
    document.body.append(tabs, stack);
    const tabPanel = tabs.querySelector<LmPanel>('lm-panel');
    const stackPanel = stack.querySelector<LmPanel>('lm-panel');
    if (!tabPanel || !stackPanel) throw new Error('Missing panels');
    await Promise.all([tabs.updateComplete, stack.updateComplete]);
    await Promise.all([tabPanel.updateComplete, stackPanel.updateComplete]);

    const tabStrip = tabs.shadowRoot?.querySelector<HTMLElement>('[part~="tablist"]');
    const tabContent = tabPanel.querySelector<HTMLElement>('.content-probe');
    const stackHeader = stackPanel.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
    const stackContent = stackPanel.querySelector<HTMLElement>('.content-probe');
    if (!tabStrip || !tabContent || !stackHeader || !stackContent) {
      throw new Error('Missing chrome elements');
    }

    const stripRect = tabStrip.getBoundingClientRect();
    const tabContentRect = tabContent.getBoundingClientRect();
    const stackHeaderRect = stackHeader.getBoundingClientRect();
    const stackContentRect = stackContent.getBoundingClientRect();

    expect(stripRect.height).toBeCloseTo(stackHeaderRect.height, 0);
    expect(tabContentRect.left).toBeCloseTo(stackContentRect.left, 0);
    expect(tabContentRect.right).toBeCloseTo(stackContentRect.right, 0);
  });

  it('resizes expanded stack panels with the pointer', async () => {
    const zone = document.createElement('lm-panel-zone') as LmPanelZone;
    zone.name = 'stack';
    zone.label = 'Stack';
    zone.layout = 'stack';
    zone.style.inlineSize = '400px';
    zone.style.blockSize = '400px';
    zone.innerHTML = `
      <lm-panel name="one" heading="One" collapsible><p>One</p></lm-panel>
      <lm-panel name="two" heading="Two" collapsible><p>Two</p></lm-panel>
    `;
    document.body.append(zone);
    const panels = [...zone.querySelectorAll<LmPanel>('lm-panel')];
    await Promise.all([zone.updateComplete, ...panels.map((panel) => panel.updateComplete)]);

    expect(panels.map((panel) => panel.size)).toEqual([50, 50]);
    const handle = panels[0]?.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing panel resize handle');
    const rect = handle.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2 + 80,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await zone.updateComplete;

    expect(panels[0]?.size).toBeGreaterThan(50);
    expect(panels[1]?.size).toBeLessThan(50);
  });

  it('animates stack collapse without overflowing and restores the split', async () => {
    const zone = document.createElement('lm-panel-zone') as LmPanelZone;
    zone.name = 'stack';
    zone.label = 'Stack';
    zone.layout = 'stack';
    zone.style.cssText = 'inline-size: 320px; block-size: 320px; --lm-panel-stack-duration: 800ms';
    zone.innerHTML = `
      <lm-panel name="one" heading="One" collapsible><p style="height: 400px">One</p></lm-panel>
      <lm-panel name="two" heading="Two" collapsible><p style="height: 400px">Two</p></lm-panel>
    `;
    document.body.append(zone);
    const panels = [...zone.querySelectorAll<LmPanel>('lm-panel')];
    const [first, second] = panels;
    await Promise.all([zone.updateComplete, ...panels.map((panel) => panel.updateComplete)]);
    const header = first?.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
    const trigger = first?.shadowRoot?.querySelector<HTMLButtonElement>(
      '[part~="disclosure-trigger"]',
    );
    if (!first || !second || !header || !trigger) throw new Error('Missing stack elements');
    const headerHeight = header.getBoundingClientRect().height;
    const fullHeight = first.getBoundingClientRect().height;
    const zoneRect = zone.getBoundingClientRect();

    trigger.click();
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(first.getAnimations().length).toBeGreaterThan(0);
    const middle = first.getBoundingClientRect();
    expect(middle.height).toBeGreaterThan(headerHeight);
    expect(middle.height).toBeLessThan(fullHeight);
    expect(middle.bottom).toBeLessThanOrEqual(zoneRect.bottom + 1);
    expect(first.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      second.getBoundingClientRect().top,
    );

    await new Promise((resolve) => setTimeout(resolve, 900));
    expect(first.getBoundingClientRect().height).toBeCloseTo(headerHeight, 0);
    expect(first.shadowRoot?.querySelector('[part~="content"]')?.hasAttribute('hidden')).toBe(true);

    trigger.click();
    await new Promise((resolve) => setTimeout(resolve, 900));

    expect(first.size).toBeCloseTo(50, 1);
    expect(second.size).toBeCloseTo(50, 1);
    expect(first.getBoundingClientRect().height).toBeCloseTo(
      second.getBoundingClientRect().height,
      0,
    );
  });

  it('reorders stack panels by dragging a header', async () => {
    const zone = document.createElement('lm-panel-zone') as LmPanelZone;
    zone.name = 'stack';
    zone.label = 'Stack';
    zone.layout = 'stack';
    zone.reorderable = true;
    zone.style.inlineSize = '400px';
    zone.style.blockSize = '400px';
    zone.innerHTML = `
      <lm-panel name="one" heading="One" collapsible><p>One</p></lm-panel>
      <lm-panel name="two" heading="Two" collapsible><p>Two</p></lm-panel>
    `;
    document.body.append(zone);
    const panels = [...zone.querySelectorAll<LmPanel>('lm-panel')];
    await Promise.all([zone.updateComplete, ...panels.map((panel) => panel.updateComplete)]);

    const onReorder = vi.fn();
    zone.addEventListener('lm-panel-reorder', onReorder);
    const source = panels[1]?.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
    const target = panels[0]?.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
    if (!source || !target) throw new Error('Missing headers');
    const sourceRect = source.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    source.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: sourceRect.left + 20,
        clientY: sourceRect.top + sourceRect.height / 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: targetRect.left + 20,
        clientY: targetRect.top + 2,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await zone.updateComplete;

    expect(zone.panels.map((panel) => panel.name)).toEqual(['two', 'one']);
    expect(onReorder).toHaveBeenCalledOnce();
  });
});
