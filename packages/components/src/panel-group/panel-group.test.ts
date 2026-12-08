import { afterEach, describe, expect, it, vi } from 'vitest';
import '../panel/panel.js';
import '../panel-zone/panel-zone.js';
import './panel-group.js';
import type { LmPanelGroup } from './panel-group.js';
import type { LmPanelZone } from '../panel-zone/panel-zone.js';

function createGroup(): { group: LmPanelGroup; zones: LmPanelZone[] } {
  const group = document.createElement('lm-panel-group') as LmPanelGroup;
  group.innerHTML = `
    <lm-panel-zone name="left" label="Left">
      <lm-panel name="one" heading="One"><p>One</p></lm-panel>
    </lm-panel-zone>
    <lm-panel-zone name="right" label="Right">
      <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
    </lm-panel-zone>
  `;
  document.body.append(group);
  return { group, zones: [...group.querySelectorAll('lm-panel-zone')] };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel-group', () => {
  it('distributes equal sizes and assigns resize handles', async () => {
    const { group, zones } = createGroup();
    await group.updateComplete;

    expect(zones[0]?.size).toBe(50);
    expect(zones[1]?.size).toBe(50);
    expect(zones[0]?.resizeHandle).toBe('horizontal');
    expect(zones[1]?.resizeHandle).toBe('');
    expect(zones[0]?.style.flex).toBe('50 1 0%');
  });

  it('supports nested groups for quadrants', async () => {
    const root = document.createElement('lm-panel-group') as LmPanelGroup;
    root.innerHTML = `
      <lm-panel-group orientation="vertical">
        <lm-panel-zone name="tl" label="TL"><lm-panel name="a" heading="A">A</lm-panel></lm-panel-zone>
        <lm-panel-zone name="bl" label="BL"><lm-panel name="b" heading="B">B</lm-panel></lm-panel-zone>
      </lm-panel-group>
      <lm-panel-group orientation="vertical">
        <lm-panel-zone name="tr" label="TR"><lm-panel name="c" heading="C">C</lm-panel></lm-panel-zone>
        <lm-panel-zone name="br" label="BR"><lm-panel name="d" heading="D">D</lm-panel></lm-panel-zone>
      </lm-panel-group>
    `;
    document.body.append(root);
    await root.updateComplete;
    const nested = [...root.querySelectorAll<LmPanelGroup>('lm-panel-group')];

    expect(nested).toHaveLength(2);
    expect(nested.every((group) => group.orientation === 'vertical')).toBe(true);
    expect(root.querySelectorAll('lm-panel-zone')).toHaveLength(4);
    expect(nested[0]?.resizeHandle).toBe('horizontal');
    expect(nested[1]?.resizeHandle).toBe('');
  });

  it('resizes with the keyboard and emits the new sizes', async () => {
    const { group, zones } = createGroup();
    await group.updateComplete;
    const onResize = vi.fn();
    group.addEventListener('lm-panel-resize', onResize);
    const handle = zones[0]?.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');

    handle.focus();
    handle.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await group.updateComplete;

    expect(zones[0]?.size).toBe(52);
    expect(zones[1]?.size).toBe(48);
    expect(onResize).toHaveBeenCalledOnce();
    expect((onResize.mock.lastCall?.[0] as CustomEvent).detail).toEqual({
      orientation: 'horizontal',
      sizes: [52, 48],
    });
  });

  it('uses Shift for a larger keyboard step', async () => {
    const { group, zones } = createGroup();
    await group.updateComplete;
    const handle = zones[0]?.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');

    handle.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        shiftKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await group.updateComplete;

    expect(zones[0]?.size).toBe(40);
    expect(zones[1]?.size).toBe(60);
  });
});
