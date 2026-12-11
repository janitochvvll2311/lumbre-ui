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
