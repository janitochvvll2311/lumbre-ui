import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../panel/panel.js';
import '../panel-zone/panel-zone.js';
import './panel-group.js';
import type { LmPanelGroup } from './panel-group.js';
import type { LmPanelZone } from '../panel-zone/panel-zone.js';

function createGroup(): { group: LmPanelGroup; zones: LmPanelZone[] } {
  const group = document.createElement('lm-panel-group') as LmPanelGroup;
  group.style.inlineSize = '800px';
  group.style.blockSize = '300px';
  group.innerHTML = `
    <lm-panel-zone name="left" label="Left">
      <lm-panel name="one" heading="One"><p>One</p></lm-panel>
    </lm-panel-zone>
    <lm-panel-zone name="right" label="Right">
      <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
    </lm-panel-zone>
  `;
  const main = document.createElement('main');
  main.append(group);
  document.body.append(main);
  return { group, zones: [...group.querySelectorAll('lm-panel-zone')] };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel-group in the browser', () => {
  it('has no axe violations', async () => {
    const { group, zones } = createGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);

    await expectAxeClean();
  });

  it('resizes with the pointer', async () => {
    const { group, zones } = createGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const handle = zones[0]?.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');
    const rect = handle.getBoundingClientRect();
    const start = zones[0]!.size;

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: rect.left + 2,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: rect.left + 82,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(zones[0]!.size).toBeGreaterThan(start);
    expect(zones[0]!.size + zones[1]!.size).toBeCloseTo(100, 5);
  });
});
