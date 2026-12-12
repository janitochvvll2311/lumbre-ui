import { afterEach, describe, expect, it, vi } from 'vitest';
import '../panel/panel.js';
import '../panel-zone/panel-zone.js';
import '../window/window.js';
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

function zoneDragHandle(zone: LmPanelZone): HTMLElement {
  const tab = zone.shadowRoot?.querySelector('lm-tab');
  const handle = tab?.shadowRoot?.querySelector<HTMLElement>('[part~="drag-handle"]');
  if (!handle) throw new Error('Missing drag handle');
  return handle;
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

  it('uses Alt as the default resize modifier', async () => {
    const { group } = createGroup();
    await group.updateComplete;

    expect(group.resizeModifier).toBe('alt');
    expect(group.getAttribute('resize-modifier')).toBe('alt');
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

  it('clamps to the child min/max and emits a limit event', async () => {
    const { group, zones } = createGroup();
    await group.updateComplete;
    for (const zone of zones) {
      zone.minSize = 40;
      zone.maxSize = 60;
    }
    await group.updateComplete;
    const onLimit = vi.fn();
    group.addEventListener('lm-panel-resize-limit', onLimit);
    const handle = zones[0]?.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');

    const press = (key: string): void => {
      handle.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          shiftKey: true,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
    };
    press('ArrowRight');
    await group.updateComplete;
    expect(zones.map((zone) => zone.size)).toEqual([60, 40]);

    press('ArrowRight');
    await group.updateComplete;

    expect(zones.map((zone) => zone.size)).toEqual([60, 40]);
    expect(onLimit).toHaveBeenCalled();
    const details = onLimit.mock.calls.map((call) => (call[0] as CustomEvent).detail);
    const detail = details.find((candidate) => candidate.target === zones[0]);
    expect(detail).toMatchObject({
      target: zones[0],
      kind: 'zone',
      orientation: 'horizontal',
      min: 40,
      max: 60,
      requested: 70,
      size: 60,
    });
  });

  it('resizes only the two children sharing the dragged divider', async () => {
    const root = document.createElement('lm-panel-group') as LmPanelGroup;
    root.innerHTML = `
      <lm-panel-group orientation="horizontal">
        <lm-panel-zone name="a" label="A"><lm-panel name="a1" heading="A1">A1</lm-panel></lm-panel-zone>
        <lm-panel-zone name="b" label="B"><lm-panel name="b1" heading="B1">B1</lm-panel></lm-panel-zone>
      </lm-panel-group>
      <lm-panel-zone name="c" label="C"><lm-panel name="c1" heading="C1">C1</lm-panel></lm-panel-zone>
    `;
    document.body.append(root);
    await root.updateComplete;
    const nested = root.querySelector('lm-panel-group') as LmPanelGroup;
    const nestedZones = [...nested.querySelectorAll('lm-panel-zone')];
    const zoneC = [...root.children].find(
      (child): child is LmPanelZone => child.localName === 'lm-panel-zone',
    )!;
    await Promise.all([nested.updateComplete, ...nestedZones.map((zone) => zone.updateComplete)]);
    root.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 800,
        bottom: 200,
        width: 800,
        height: 200,
        x: 0,
        y: 0,
      }) as DOMRect;
    nested.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 400,
        bottom: 200,
        width: 400,
        height: 200,
        x: 0,
        y: 0,
      }) as DOMRect;
    const handle =
      nestedZones[0]?.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        isPrimary: true,
        clientX: 200,
        clientY: 100,
        bubbles: true,
        composed: true,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 250, clientY: 100 }));
    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 250, clientY: 100 }));
    await root.updateComplete;

    expect(nestedZones[0]?.size).toBeCloseTo(62.5);
    expect(nestedZones[1]?.size).toBeCloseTo(37.5);
    expect(nested.size).toBe(50);
    expect(zoneC.size).toBe(50);
  });

  it('flattens same-orientation auto-created groups', async () => {
    const root = document.createElement('lm-panel-group') as LmPanelGroup;
    root.innerHTML = `
      <lm-panel-group orientation="horizontal" auto-created>
        <lm-panel-zone name="a" label="A" auto-created><lm-panel name="a" heading="A">A</lm-panel></lm-panel-zone>
        <lm-panel-zone name="b" label="B" auto-created><lm-panel name="b" heading="B">B</lm-panel></lm-panel-zone>
      </lm-panel-group>
      <lm-panel-zone name="c" label="C"><lm-panel name="c" heading="C">C</lm-panel></lm-panel-zone>
    `;
    document.body.append(root);
    await root.updateComplete;
    await Promise.resolve();
    await root.updateComplete;

    expect(root.layoutChildren.map((child) => child.localName)).toEqual([
      'lm-panel-zone',
      'lm-panel-zone',
      'lm-panel-zone',
    ]);
    expect(root.layoutChildren.map((child) => (child as LmPanelZone).name)).toEqual([
      'a',
      'b',
      'c',
    ]);
    expect(root.layoutChildren.map((child) => child.size)).toEqual([25, 25, 50]);
  });

  it('unwraps a single-child auto-created group', async () => {
    const root = document.createElement('lm-panel-group') as LmPanelGroup;
    root.innerHTML = `
      <lm-panel-group orientation="vertical" auto-created size="40">
        <lm-panel-zone name="a" label="A" auto-created><lm-panel name="a" heading="A">A</lm-panel></lm-panel-zone>
      </lm-panel-group>
      <lm-panel-zone name="b" label="B" size="60"><lm-panel name="b" heading="B">B</lm-panel></lm-panel-zone>
    `;
    document.body.append(root);
    await root.updateComplete;
    await Promise.resolve();
    await root.updateComplete;

    expect(root.layoutChildren.map((child) => child.localName)).toEqual([
      'lm-panel-zone',
      'lm-panel-zone',
    ]);
    expect(root.layoutChildren[0]?.size).toBe(40);
    expect(root.layoutChildren[1]?.size).toBe(60);
  });

  it('moves a panel between zones with the pointer', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const left = zones[0]!;
    const right = zones[1]!;
    left.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 400,
        bottom: 100,
        width: 400,
        height: 100,
        x: 0,
        y: 0,
      }) as DOMRect;
    right.getBoundingClientRect = () =>
      ({
        left: 400,
        top: 0,
        right: 800,
        bottom: 100,
        width: 400,
        height: 100,
        x: 400,
        y: 0,
      }) as DOMRect;
    const onMove = vi.fn();
    group.addEventListener('lm-panel-move', onMove);
    const handle = zoneDragHandle(left);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        isPrimary: true,
        clientX: 100,
        clientY: 50,
        bubbles: true,
        composed: true,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 600, clientY: 50 }));
    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 600, clientY: 50 }));
    await group.updateComplete;

    expect(left.panels).toHaveLength(0);
    expect(right.panels).toHaveLength(2);
    expect(onMove).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { name: 'one', from: 'left', to: 'right' } }),
    );
    expect(right.selected).toBe('one');
  });

  it('keeps a tab inside its strip as a reorder without the drag ghost', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const left = zones[0]!;
    const tabRect = {
      left: 0,
      top: 0,
      right: 100,
      bottom: 30,
      width: 100,
      height: 30,
      x: 0,
      y: 0,
    } as DOMRect;
    const stripRect = {
      left: 0,
      top: 0,
      right: 400,
      bottom: 30,
      width: 400,
      height: 30,
      x: 0,
      y: 0,
    } as DOMRect;
    vi.spyOn(left, 'tabRect').mockReturnValue(tabRect);
    Object.defineProperty(left, 'tabStripRect', { configurable: true, value: stripRect });
    const handle = zoneDragHandle(left);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        isPrimary: true,
        clientX: 10,
        clientY: 10,
        bubbles: true,
        composed: true,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 70, clientY: 10 }));
    await group.updateComplete;

    const ghost = group.shadowRoot?.querySelector<HTMLElement>('[part~="drag-ghost"]');
    expect(ghost?.hidden).toBe(true);
    expect(left.shadowRoot?.querySelector('lm-tab')?.hasAttribute('data-relocating')).toBe(false);
    expect(left.hasAttribute('data-drop-target')).toBe(false);
    expect(left.hasAttribute('data-drop-split')).toBe(false);

    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 70, clientY: 10 }));
  });

  it('reorders tabs live inside the strip and emits once on drop', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.relocatable = true;
    group.innerHTML = `
      <lm-panel-zone name="left" label="Left">
        <lm-panel name="a" heading="A">A</lm-panel>
        <lm-panel name="b" heading="B">B</lm-panel>
        <lm-panel name="c" heading="C">C</lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    await group.updateComplete;
    const zone = group.querySelector('lm-panel-zone') as LmPanelZone;
    await zone.updateComplete;
    zone.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 400,
        bottom: 200,
        width: 400,
        height: 200,
        x: 0,
        y: 0,
      }) as DOMRect;
    vi.spyOn(zone, 'tabRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 100,
      bottom: 30,
      width: 100,
      height: 30,
      x: 0,
      y: 0,
    } as DOMRect);
    Object.defineProperty(zone, 'tabStripRect', {
      configurable: true,
      value: {
        left: 0,
        top: 0,
        right: 400,
        bottom: 30,
        width: 400,
        height: 30,
        x: 0,
        y: 0,
      } as DOMRect,
    });
    const onReorder = vi.fn();
    group.addEventListener('lm-panel-reorder', onReorder);
    const handle = zoneDragHandle(zone);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        isPrimary: true,
        clientX: 10,
        clientY: 10,
        bubbles: true,
        composed: true,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 50, clientY: 10 }));
    await group.updateComplete;

    expect(zone.panels.map((panel) => panel.name)).toEqual(['b', 'c', 'a']);
    expect(onReorder).not.toHaveBeenCalled();

    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 50, clientY: 10 }));
    await group.updateComplete;

    expect(onReorder).toHaveBeenCalledOnce();
    expect(onReorder).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { name: 'a', zone: 'left', from: 0, to: 2 } }),
    );
  });

  it('moves a tab to another zone when dropped before the dwell', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const left = zones[0]!;
    const right = zones[1]!;
    left.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 400,
        bottom: 100,
        width: 400,
        height: 100,
        x: 0,
        y: 0,
      }) as DOMRect;
    right.getBoundingClientRect = () =>
      ({
        left: 400,
        top: 0,
        right: 800,
        bottom: 100,
        width: 400,
        height: 100,
        x: 400,
        y: 0,
      }) as DOMRect;
    const onSplit = vi.fn();
    group.addEventListener('lm-panel-split', onSplit);
    const handle = zoneDragHandle(left);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        isPrimary: true,
        clientX: 100,
        clientY: 50,
        bubbles: true,
        composed: true,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 410, clientY: 50 }));

    expect(right.hasAttribute('data-drop-split')).toBe(false);
    expect(right.hasAttribute('data-drop-target')).toBe(true);

    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 410, clientY: 50 }));
    await group.updateComplete;

    expect(onSplit).not.toHaveBeenCalled();
    expect(group.querySelector('lm-panel-group')).toBeNull();
    expect(left.panels).toHaveLength(0);
    expect(right.panels).toHaveLength(2);
  });

  it('splits its own zone when a tab hovers the content area for 50 ms', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const left = zones[0]!;
    const panel = left.panels[0]!;
    left.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 400,
        bottom: 200,
        width: 400,
        height: 200,
        x: 0,
        y: 0,
      }) as DOMRect;
    vi.spyOn(left, 'tabRect').mockReturnValue({
      left: 0,
      top: 0,
      right: 100,
      bottom: 30,
      width: 100,
      height: 30,
      x: 0,
      y: 0,
    } as DOMRect);
    Object.defineProperty(left, 'tabStripRect', {
      configurable: true,
      value: {
        left: 0,
        top: 0,
        right: 400,
        bottom: 30,
        width: 400,
        height: 30,
        x: 0,
        y: 0,
      } as DOMRect,
    });
    Object.defineProperty(left, 'contentRect', {
      configurable: true,
      value: {
        left: 0,
        top: 30,
        right: 400,
        bottom: 200,
        width: 400,
        height: 170,
        x: 0,
        y: 30,
      } as DOMRect,
    });
    const onSplit = vi.fn();
    group.addEventListener('lm-panel-split', onSplit);
    const handle = zoneDragHandle(left);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        isPrimary: true,
        clientX: 50,
        clientY: 10,
        bubbles: true,
        composed: true,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 150, clientY: 100 }));
    await new Promise((resolve) => setTimeout(resolve, 60));
    await group.updateComplete;

    expect(left.hasAttribute('data-drop-split')).toBe(true);

    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 150, clientY: 100 }));
    await group.updateComplete;

    const nested = group.querySelector('lm-panel-group');
    expect(nested).toBeNull();
    expect(left.parentElement).toBe(group);
    expect(left.panels).toHaveLength(0);
    expect([...group.children].filter((child) => child.localName === 'lm-panel-zone')).toHaveLength(
      3,
    );
    expect(group.querySelector('lm-panel')).toBe(panel);
    expect(onSplit).toHaveBeenCalledWith(
      expect.objectContaining({ detail: expect.objectContaining({ target: 'left' }) }),
    );
  });

  it('relocates with Alt+Arrow using zone geometry', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const left = zones[0]!;
    const right = zones[1]!;
    left.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 400,
        bottom: 100,
        width: 400,
        height: 100,
        x: 0,
        y: 0,
      }) as DOMRect;
    right.getBoundingClientRect = () =>
      ({
        left: 400,
        top: 0,
        right: 800,
        bottom: 100,
        width: 400,
        height: 100,
        x: 400,
        y: 0,
      }) as DOMRect;
    const tab = left.shadowRoot?.querySelector<HTMLElement>('[role="tab"]');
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
    await group.updateComplete;

    expect(left.panels).toHaveLength(0);
    expect(right.panels).toHaveLength(2);
  });

  it('reorders with Alt+Shift+Arrow and emits lm-panel-reorder', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.relocatable = true;
    group.innerHTML = `
      <lm-panel-zone name="left" label="Left">
        <lm-panel name="a" heading="A">A</lm-panel>
        <lm-panel name="b" heading="B">B</lm-panel>
        <lm-panel name="c" heading="C">C</lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    await group.updateComplete;
    const zone = group.querySelector('lm-panel-zone') as LmPanelZone;
    await zone.updateComplete;
    const onReorder = vi.fn();
    group.addEventListener('lm-panel-reorder', onReorder);
    const tab = zone.shadowRoot?.querySelector<HTMLElement>('[role="tab"]');
    if (!tab) throw new Error('Missing tab');

    tab.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        altKey: true,
        shiftKey: true,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await group.updateComplete;

    expect(zone.panels.map((panel) => panel.name)).toEqual(['b', 'a', 'c']);
    expect(onReorder).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { name: 'a', zone: 'left', from: 0, to: 1 } }),
    );
  });

  it('removes empty auto-created zones and groups', async () => {
    const root = document.createElement('lm-panel-group') as LmPanelGroup;
    root.innerHTML = `
      <lm-panel-group auto-created>
        <lm-panel-zone name="auto" label="Auto" auto-created>
          <lm-panel name="one" heading="One">One</lm-panel>
        </lm-panel-zone>
      </lm-panel-group>
    `;
    document.body.append(root);
    await root.updateComplete;
    await Promise.resolve();
    expect(root.querySelector('lm-panel-group')).toBeNull();
    const zone = root.querySelector('lm-panel-zone') as LmPanelZone;
    await zone.updateComplete;

    zone.querySelector('lm-panel')?.remove();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await root.updateComplete;

    expect(zone.isConnected).toBe(false);
    expect(root.layoutChildren).toHaveLength(0);
  });

  it('emits a pure detach event when dropped outside every zone', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const left = zones[0]!;
    const panel = left.panels[0]!;
    left.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        right: 400,
        bottom: 100,
        width: 400,
        height: 100,
        x: 0,
        y: 0,
      }) as DOMRect;
    const onDetach = vi.fn();
    group.addEventListener('lm-panel-detach', onDetach);
    const handle = zoneDragHandle(left);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        button: 0,
        isPrimary: true,
        clientX: 100,
        clientY: 20,
        bubbles: true,
        composed: true,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointermove', { clientX: 2000, clientY: 2000 }));
    document.dispatchEvent(new PointerEvent('pointerup', { clientX: 2000, clientY: 2000 }));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onDetach).toHaveBeenCalledOnce();
    const event = onDetach.mock.calls[0]?.[0] as CustomEvent;
    expect(event.cancelable).toBe(false);
    expect(event.detail).toMatchObject({ name: 'one', from: 'left' });
    expect(event.detail.panel).toBe(panel);
    expect(left.panels).toHaveLength(1);
    expect(document.querySelector('lm-window')).toBeNull();
  });

  it('lets an ancestor remove an empty zone and keeps the tree flattened', async () => {
    const root = document.createElement('lm-panel-group') as LmPanelGroup;
    root.innerHTML = `
      <lm-panel-group orientation="vertical" auto-created>
        <lm-panel-zone name="a" label="A">
          <lm-panel name="a1" heading="A1">A</lm-panel>
        </lm-panel-zone>
        <lm-panel-zone name="b" label="B">
          <lm-panel name="b1" heading="B1">B</lm-panel>
        </lm-panel-zone>
      </lm-panel-group>
    `;
    document.body.append(root);
    const zones = [...root.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await Promise.all([root.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    root.addEventListener('lm-zone-panels-change', (event) => {
      const detail = (event as CustomEvent<{ count?: number }>).detail;
      if (detail?.count === 0) (event.target as Element).remove();
    });

    zones[0]?.querySelector('lm-panel')?.remove();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await root.updateComplete;

    expect(root.querySelector('lm-panel-zone[name="a"]')).toBeNull();
    expect(root.querySelector('lm-panel-group')).toBeNull();
    expect(root.querySelector('lm-panel-zone[name="b"]')?.parentElement).toBe(root);
  });

  it('lets an ancestor remove an empty stack section and renormalizes sizes', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.layout = 'stack';
    group.innerHTML = `
      <lm-panel-zone name="a" label="A">
        <lm-panel name="a1" heading="A1">A</lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="b" label="B">
        <lm-panel name="b1" heading="B1">B</lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    const zones = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    group.addEventListener('lm-zone-panels-change', (event) => {
      const detail = (event as CustomEvent<{ count?: number }>).detail;
      if (detail?.count === 0) (event.target as Element).remove();
    });

    zones[0]?.querySelector('lm-panel')?.remove();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await group.updateComplete;

    expect(group.stackSections.map((zone) => zone.name)).toEqual(['b']);
    expect(zones[1]?.size).toBe(100);
  });

  it('stacks direct zones as collapsible sections', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.layout = 'stack';
    group.style.setProperty('--lm-panel-stack-duration', '0ms');
    group.innerHTML = `
      <lm-panel-zone name="one" label="One" collapsible>
        <lm-panel name="a" heading="A">A</lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="two" label="Two" collapsible>
        <lm-panel name="b" heading="B">B</lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    const zones = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));

    expect(zones[0]?.size).toBe(50);
    expect(zones[1]?.size).toBe(50);
    expect(zones[0]?.resizeHandle).toBe('vertical');
    expect(zones[1]?.resizeHandle).toBe('');

    zones[0]!.collapsed = true;
    await zones[0]!.updateComplete;
    await group.updateComplete;

    expect(zones[0]?.style.flex).toBe('0 0 auto');
    expect(zones[0]?.style.blockSize).toBe(`${zones[0]?.tabStripRect?.height ?? 0}px`);
    expect(zones[1]?.style.flex).toBe('50 1 0%');
    expect(zones[1]?.resizeHandle).toBe('');

    zones[0]!.collapsed = false;
    await zones[0]!.updateComplete;
    await group.updateComplete;

    expect(zones[0]?.size).toBe(50);
    expect(zones[1]?.size).toBe(50);
    expect(zones[0]?.style.flex).toBe('50 1 0%');
  });

  it('keeps one stack section open when single is enabled', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.layout = 'stack';
    group.style.setProperty('--lm-panel-stack-duration', '0ms');
    group.innerHTML = `
      <lm-panel-zone name="one" label="One" collapsible>
        <lm-panel name="a" heading="A">A</lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="two" label="Two" collapsible>
        <lm-panel name="b" heading="B">B</lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    const zones = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));

    group.single = true;
    await group.updateComplete;
    expect(zones[0]?.collapsed).toBe(false);
    expect(zones[1]?.collapsed).toBe(true);

    const trigger = zones[1]?.shadowRoot?.querySelector<HTMLButtonElement>('[part~="collapse"]');
    trigger?.click();
    await zones[1]!.updateComplete;
    await group.updateComplete;

    expect(zones[0]?.collapsed).toBe(true);
    expect(zones[1]?.collapsed).toBe(false);
  });

  it('clears stack sizing when switching back to split', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.layout = 'stack';
    group.style.setProperty('--lm-panel-stack-duration', '0ms');
    group.innerHTML = `
      <lm-panel-zone name="one" label="One" collapsible>
        <lm-panel name="a" heading="A">A</lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="two" label="Two" collapsible>
        <lm-panel name="b" heading="B">B</lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    const zones = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await group.updateComplete;
    await Promise.all(zones.map((zone) => zone.updateComplete));
    zones[0]!.collapsed = true;
    await zones[0]!.updateComplete;
    await group.updateComplete;

    group.layout = 'split';
    await group.updateComplete;
    await zones[0]!.updateComplete;

    expect(zones[0]?.collapsed).toBe(false);
    expect(zones[0]?.style.blockSize).toBe('');
    expect(zones[0]?.style.flex).toBe('50 1 0%');
    expect(zones[0]?.resizeHandle).toBe('horizontal');
  });
});
