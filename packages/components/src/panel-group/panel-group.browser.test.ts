import { afterEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../panel/panel.js';
import '../panel-zone/panel-zone.js';
import './panel-group.js';
import type { LmPanelGroup } from './panel-group.js';
import type { LmPanelZone } from '../panel-zone/panel-zone.js';
import { panelGroupStyles } from './panel-group.styles.js';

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

function zoneDragHandle(zone: LmPanelZone): HTMLElement {
  const tab = zone.shadowRoot?.querySelector('lm-tab');
  const handle = tab?.shadowRoot?.querySelector<HTMLElement>('[part~="drag-handle"]');
  if (!handle) throw new Error('Missing drag handle');
  return handle;
}

function createStackGroup(duration = '0ms'): { group: LmPanelGroup; zones: LmPanelZone[] } {
  const group = document.createElement('lm-panel-group') as LmPanelGroup;
  group.layout = 'stack';
  group.style.inlineSize = '600px';
  group.style.blockSize = '400px';
  group.style.setProperty('--lm-panel-stack-duration', duration);
  group.innerHTML = `
    <lm-panel-zone name="one" label="One" collapsible>
      <lm-panel name="a" heading="Alpha" closable><div style="height: 300px">A</div></lm-panel>
    </lm-panel-zone>
    <lm-panel-zone name="two" label="Two" collapsible>
      <lm-panel name="b" heading="Beta" closable><div style="height: 300px">B</div></lm-panel>
    </lm-panel-zone>
    <lm-panel-zone name="three" label="Three" collapsible>
      <lm-panel name="c" heading="Gamma" closable><div style="height: 300px">C</div></lm-panel>
    </lm-panel-zone>
  `;
  const main = document.createElement('main');
  main.append(group);
  document.body.append(main);
  return { group, zones: [...group.querySelectorAll('lm-panel-zone')] };
}

function stackCollapse(zone: LmPanelZone): HTMLButtonElement {
  const trigger = zone.shadowRoot?.querySelector<HTMLButtonElement>('[part~="collapse"]');
  if (!trigger) throw new Error('Missing collapse control');
  return trigger;
}

function zoneChromeHeight(zone: LmPanelZone): number {
  return (zone.headingRect?.height ?? 0) + (zone.chromeRect?.height ?? 0);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-panel-group in the browser', () => {
  it('has no axe violations', async () => {
    const { group, zones } = createGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);

    await expectAxeClean();
  });

  it('moves a panel between zones with the pointer', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const handle = zoneDragHandle(zones[0]!);
    const left = zones[0]!;
    const right = zones[1]!;
    const handleRect = handle.getBoundingClientRect();
    const targetRect = right.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + 4,
        clientY: handleRect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: targetRect.left + targetRect.width / 2,
        clientY: targetRect.top + targetRect.height / 2,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await group.updateComplete;

    expect(left.panels).toHaveLength(0);
    expect(right.panels).toHaveLength(2);
    expect(right.selected).toBe('one');

    const gap = parseFloat(getComputedStyle(left).paddingInlineEnd);
    const leftRect = left.getBoundingClientRect();
    const rightRect = right.getBoundingClientRect();
    const scroller = left.shadowRoot?.querySelector<HTMLElement>('lm-scrollbar');
    expect(gap).toBeGreaterThanOrEqual(6);
    expect(rightRect.left).toBeCloseTo(leftRect.right, 0);
    expect(
      leftRect.right - (scroller?.getBoundingClientRect().right ?? leftRect.right),
    ).toBeCloseTo(gap, 0);
    expect(left.getAttribute('resize-handle')).toBe('horizontal');
    expect(right.getAttribute('resize-handle')).toBe('');
  });

  it('keeps the gap when relocation removes an empty auto-created branch', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.relocatable = true;
    group.style.inlineSize = '900px';
    group.style.blockSize = '400px';
    group.innerHTML = `
      <lm-panel-group orientation="vertical" auto-created>
        <lm-panel-zone name="top-left" auto-created label="Top left">
          <lm-panel name="one" heading="One"><p>One</p></lm-panel>
        </lm-panel-zone>
        <lm-panel-zone name="bottom-left" auto-created label="Bottom left">
          <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
        </lm-panel-zone>
      </lm-panel-group>
      <lm-panel-group orientation="vertical" auto-created>
        <lm-panel-zone name="top-right" auto-created label="Top right">
          <lm-panel name="three" heading="Three"><p>Three</p></lm-panel>
        </lm-panel-zone>
        <lm-panel-zone name="bottom-right" auto-created label="Bottom right">
          <lm-panel name="four" heading="Four"><p>Four</p></lm-panel>
        </lm-panel-zone>
      </lm-panel-group>
    `;
    document.body.append(group);
    await group.updateComplete;
    const zones = [...group.querySelectorAll('lm-panel-zone')] as LmPanelZone[];
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const source = zones.find((zone) => zone.name === 'top-left');
    const target = zones.find((zone) => zone.name === 'bottom-right');
    if (!source || !target) throw new Error('Missing zones');
    const handle = zoneDragHandle(source);
    const handleRect = handle.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + 4,
        clientY: handleRect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: targetRect.left + targetRect.width / 2,
        clientY: targetRect.top + targetRect.height / 2,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    await group.updateComplete;

    const children = group.layoutChildren;
    const gap = parseFloat(getComputedStyle(children[0]!).paddingInlineEnd);
    expect(gap).toBeGreaterThanOrEqual(6);
    expect(children.length).toBeGreaterThan(1);
    for (let index = 0; index < children.length; index += 1) {
      const child = children[index]!;
      expect(child.getAttribute('resize-handle')).toBe(
        index === children.length - 1 ? '' : 'horizontal',
      );
      if (index > 0) {
        const previousChild = children[index - 1]!;
        const previous = previousChild.getBoundingClientRect();
        const current = child.getBoundingClientRect();
        expect(current.left).toBeCloseTo(previous.right, 0);
        expect(parseFloat(getComputedStyle(previousChild).paddingInlineEnd)).toBeCloseTo(gap, 0);
      }
    }
    expect(parseFloat(getComputedStyle(children.at(-1)!).paddingInlineEnd)).toBe(0);
  });

  it('reorders a tab inside its zone with the pointer', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.relocatable = true;
    group.style.inlineSize = '800px';
    group.style.blockSize = '200px';
    group.innerHTML = `
      <lm-panel-zone name="left" label="Left">
        <lm-panel name="a" heading="A">A</lm-panel>
        <lm-panel name="b" heading="B">B</lm-panel>
        <lm-panel name="c" heading="C">C</lm-panel>
      </lm-panel-zone>
    `;
    const main = document.createElement('main');
    main.append(group);
    document.body.append(main);
    const outside = document.createElement('button');
    outside.textContent = 'Outside';
    document.body.append(outside);
    outside.focus();
    await group.updateComplete;
    const zone = group.querySelector('lm-panel-zone') as LmPanelZone;
    await zone.updateComplete;
    const handle = zoneDragHandle(zone);
    const tabs = [...zone.shadowRoot!.querySelectorAll<HTMLElement>('[role="tab"]')];
    if (!tabs[2]) throw new Error('Missing elements');
    const handleRect = handle.getBoundingClientRect();
    const targetRect = tabs[2]!.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + 4,
        clientY: handleRect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: targetRect.right - 2,
        clientY: targetRect.top + targetRect.height / 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        clientX: targetRect.right - 2,
        clientY: targetRect.top + targetRect.height / 2,
      }),
    );
    await group.updateComplete;

    expect(zone.panels.map((panel) => panel.name)).toEqual(['b', 'c', 'a']);
    expect(document.activeElement).toBe(outside);
  });

  it('splits the target zone when dragging a tab near an edge', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const left = zones[0]!;
    const right = zones[1]!;
    const handle = zoneDragHandle(right);
    const handleRect = handle.getBoundingClientRect();
    const leftRect = left.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + 4,
        clientY: handleRect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: leftRect.left + 5,
        clientY: leftRect.top + leftRect.height / 2,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 60));
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await Promise.resolve();
    await group.updateComplete;

    expect(group.querySelector('lm-panel-group')).toBeNull();
    expect(left.parentElement).toBe(group);
    expect([...group.children].filter((child) => child.localName === 'lm-panel-zone')).toHaveLength(
      3,
    );
  });

  it('emits a pure detach event after the tab leaves its strip', async () => {
    const { group, zones } = createGroup();
    group.relocatable = true;
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const left = zones[0]!;
    const panel = left.panels[0]!;
    const onDetach = vi.fn();
    group.addEventListener('lm-panel-detach', onDetach);
    const handle = zoneDragHandle(left);
    const rect = handle.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: rect.left + 4,
        clientY: rect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', { bubbles: true, clientX: 1000, clientY: 700 }),
    );
    await group.updateComplete;
    const ghost = group.shadowRoot?.querySelector<HTMLElement>('[part~="drag-ghost"]');
    expect(ghost?.hidden).toBe(false);
    expect(ghost?.textContent).toContain('One');

    document.dispatchEvent(
      new PointerEvent('pointerup', { bubbles: true, clientX: 1000, clientY: 700 }),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(onDetach).toHaveBeenCalledOnce();
    const event = onDetach.mock.calls[0]?.[0] as CustomEvent;
    expect(event.cancelable).toBe(false);
    expect(event.detail).toMatchObject({ name: 'one', from: 'left' });
    expect(event.detail.panel).toBe(panel);
    expect(ghost?.hidden).toBe(true);
    expect(document.querySelector('lm-window')).toBeNull();
    expect(left.panels).toHaveLength(1);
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

  it('tracks the cursor by the same pixel distance while resizing', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.innerHTML = `
      <lm-panel-zone name="a" label="A"><lm-panel name="a1" heading="A1">A1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="b" label="B"><lm-panel name="b1" heading="B1">B1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="c" label="C"><lm-panel name="c1" heading="C1">C1</lm-panel></lm-panel-zone>
    `;
    group.style.inlineSize = '900px';
    group.style.blockSize = '300px';
    document.body.append(group);
    await group.updateComplete;
    const zones = [...group.querySelectorAll('lm-panel-zone')];
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const [a, b, c] = zones as [LmPanelZone, LmPanelZone, LmPanelZone];
    const beforeA = a.getBoundingClientRect().width;
    const beforeB = b.getBoundingClientRect().width;
    const beforeC = c.getBoundingClientRect().width;
    const handle = a.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');
    const rect = handle.getBoundingClientRect();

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
        clientX: rect.left + 62,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(a.getBoundingClientRect().width - beforeA).toBeCloseTo(60, 0);
    expect(beforeB - b.getBoundingClientRect().width).toBeCloseTo(30, 0);
    expect(beforeC - c.getBoundingClientRect().width).toBeCloseTo(30, 0);
  });

  it('normalizes authored sizes before tracking the cursor', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.innerHTML = `
      <lm-panel-zone name="a" label="A" size="30"><lm-panel name="a1" heading="A1">A1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="b" label="B" size="30"><lm-panel name="b1" heading="B1">B1</lm-panel></lm-panel-zone>
    `;
    group.style.inlineSize = '600px';
    group.style.blockSize = '300px';
    document.body.append(group);
    await group.updateComplete;
    const zones = [...group.querySelectorAll('lm-panel-zone')];
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const [a, b] = zones as [LmPanelZone, LmPanelZone];
    expect(a.size).toBeCloseTo(50);
    expect(b.size).toBeCloseTo(50);
    const beforeA = a.getBoundingClientRect().width;
    const handle = a.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');
    const rect = handle.getBoundingClientRect();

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
        clientX: rect.left + 62,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(a.getBoundingClientRect().width - beforeA).toBeCloseTo(60, 0);
  });

  it('resizes both sides proportionally around the divider', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.innerHTML = `
      <lm-panel-zone name="a" label="A"><lm-panel name="a1" heading="A1">A1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="b" label="B"><lm-panel name="b1" heading="B1">B1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="c" label="C"><lm-panel name="c1" heading="C1">C1</lm-panel></lm-panel-zone>
    `;
    group.style.inlineSize = '900px';
    group.style.blockSize = '300px';
    document.body.append(group);
    await group.updateComplete;
    const zones = [...group.querySelectorAll('lm-panel-zone')];
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const [a, b, c] = zones as [LmPanelZone, LmPanelZone, LmPanelZone];
    const sizes = zones.map((zone) => zone.size);
    const handle = a.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');
    const rect = handle.getBoundingClientRect();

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
        clientX: rect.left + 62,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(a.size).toBeGreaterThan(sizes[0]!);
    expect(b.size).toBeLessThan(sizes[1]!);
    expect(c.size).toBeLessThan(sizes[2]!);
    expect(sizes[1]! - b.size).toBeCloseTo(sizes[2]! - c.size, 5);
    expect(a.size - sizes[0]!).toBeCloseTo(sizes[1]! - b.size + (sizes[2]! - c.size), 5);
  });

  it('uses adjacent-pair resizing while the default Alt modifier is held', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.innerHTML = `
      <lm-panel-zone name="a" label="A"><lm-panel name="a1" heading="A1">A1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="b" label="B"><lm-panel name="b1" heading="B1">B1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="c" label="C"><lm-panel name="c1" heading="C1">C1</lm-panel></lm-panel-zone>
    `;
    group.style.inlineSize = '900px';
    group.style.blockSize = '300px';
    document.body.append(group);
    await group.updateComplete;
    const zones = [...group.querySelectorAll('lm-panel-zone')];
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const [a, b, c] = zones as [LmPanelZone, LmPanelZone, LmPanelZone];
    const sizes = zones.map((zone) => zone.size);
    const handle = a.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');
    const rect = handle.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        altKey: true,
        clientX: rect.left + 2,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: rect.left + 62,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(a.size).toBeGreaterThan(sizes[0]!);
    expect(b.size).toBeLessThan(sizes[1]!);
    expect(c.size).toBeCloseTo(sizes[2]!, 5);
  });

  it('honors a custom resize modifier', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.setAttribute('resize-modifier', 'shift');
    group.innerHTML = `
      <lm-panel-zone name="a" label="A"><lm-panel name="a1" heading="A1">A1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="b" label="B"><lm-panel name="b1" heading="B1">B1</lm-panel></lm-panel-zone>
      <lm-panel-zone name="c" label="C"><lm-panel name="c1" heading="C1">C1</lm-panel></lm-panel-zone>
    `;
    group.style.inlineSize = '900px';
    group.style.blockSize = '300px';
    document.body.append(group);
    await group.updateComplete;
    const zones = [...group.querySelectorAll('lm-panel-zone')];
    await Promise.all(zones.map((zone) => zone.updateComplete));
    const [a, b, c] = zones as [LmPanelZone, LmPanelZone, LmPanelZone];
    const sizes = zones.map((zone) => zone.size);
    const handle = a.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');
    const rect = handle.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        shiftKey: true,
        clientX: rect.left + 2,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: rect.left + 62,
        clientY: rect.top + 20,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(a.size).toBeGreaterThan(sizes[0]!);
    expect(b.size).toBeLessThan(sizes[1]!);
    expect(c.size).toBeCloseTo(sizes[2]!, 5);
  });

  it('spaces zones and nested groups with the same layout gap', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.style.inlineSize = '900px';
    group.style.blockSize = '300px';
    group.innerHTML = `
      <lm-panel-zone name="zone" label="Zone">
        <lm-panel name="one" heading="One"><p>One</p></lm-panel>
      </lm-panel-zone>
      <lm-panel-group orientation="vertical">
        <lm-panel-zone name="nested" label="Nested">
          <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
        </lm-panel-zone>
      </lm-panel-group>
      <lm-panel-zone name="last" label="Last">
        <lm-panel name="three" heading="Three"><p>Three</p></lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    await group.updateComplete;
    const children = group.layoutChildren;
    await Promise.all(
      children.flatMap((child) => [
        child.updateComplete,
        ...(child instanceof HTMLElement
          ? [...child.querySelectorAll('lm-panel-zone')].map((zone) => zone.updateComplete)
          : []),
      ]),
    );

    const [zone, nested, last] = children as [LmPanelZone, LmPanelGroup, LmPanelZone];
    const gap = parseFloat(getComputedStyle(zone).paddingInlineEnd);
    expect(gap).toBeGreaterThanOrEqual(6);
    expect(parseFloat(getComputedStyle(nested).paddingInlineEnd)).toBeCloseTo(gap, 0);
    expect(parseFloat(getComputedStyle(last).paddingInlineEnd)).toBe(0);
    expect(nested.getBoundingClientRect().left).toBeCloseTo(zone.getBoundingClientRect().right, 0);
    expect(last.getBoundingClientRect().left).toBeCloseTo(nested.getBoundingClientRect().right, 0);
  });

  it('resizes vertically through the gap handle', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.orientation = 'vertical';
    group.style.inlineSize = '500px';
    group.style.blockSize = '400px';
    group.innerHTML = `
      <lm-panel-zone name="top" label="Top">
        <lm-panel name="one" heading="One"><p>One</p></lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="bottom" label="Bottom">
        <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    await group.updateComplete;
    const zones = [...group.querySelectorAll('lm-panel-zone')] as [LmPanelZone, LmPanelZone];
    await Promise.all(zones.map((zone) => zone.updateComplete));

    const [top, bottom] = zones;
    const start = top.size;
    const handle = top.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');
    const rect = handle.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: rect.left + 80,
        clientY: rect.top + rect.height / 2,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: rect.left + 80,
        clientY: rect.top + rect.height / 2 + 40,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(top.size).toBeGreaterThan(start);
    expect(top.size + bottom.size).toBeCloseTo(100, 5);
  });

  it('delays the gap focus outline until the pointer rests over it', async () => {
    const { group, zones } = createGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);

    const zone = zones[0]!;
    const handle = zone.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing handle');
    const rect = handle.getBoundingClientRect();
    const base = getComputedStyle(handle).backgroundColor;
    expect(base).not.toBe('rgba(0, 0, 0, 0)');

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
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(getComputedStyle(handle).backgroundColor).toBe(base);
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    await userEvent.hover(handle);
    expect(handle.matches(':hover')).toBe(true);
    expect(getComputedStyle(handle).transitionDelay).toContain('0.05s');
    await new Promise((resolve) => setTimeout(resolve, 180));

    const hovered = getComputedStyle(handle);
    const grip = zone.shadowRoot?.querySelector<HTMLElement>('[part~="resize-grip"]');
    expect(hovered.backgroundColor).not.toBe(base);
    expect(hovered.boxShadow).not.toBe('none');
    expect(getComputedStyle(grip!).color).toBe('rgb(70, 102, 224)');
    await userEvent.unhover(handle);
  });

  it('uses a real row gap between stacked panels', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.orientation = 'vertical';
    group.style.inlineSize = '500px';
    group.style.blockSize = '400px';
    group.innerHTML = `
      <lm-panel-zone name="top" label="Top">
        <lm-panel name="one" heading="One"><p>One</p></lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="bottom" label="Bottom">
        <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    await group.updateComplete;
    const zones = [...group.querySelectorAll('lm-panel-zone')] as [LmPanelZone, LmPanelZone];
    await Promise.all(zones.map((zone) => zone.updateComplete));

    const [top, bottom] = zones;
    const handle = top.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing resize elements');

    const gap = parseFloat(getComputedStyle(top).paddingBlockEnd);
    const handleRect = handle.getBoundingClientRect();
    const topRect = top.getBoundingClientRect();
    const bottomRect = bottom.getBoundingClientRect();

    expect(gap).toBeGreaterThanOrEqual(6);
    expect(top.shadowRoot?.querySelector('.base .resize-handle')).toBeNull();
    expect(handleRect.height).toBeCloseTo(gap, 0);
    expect(handleRect.top).toBeCloseTo(topRect.bottom - gap, 0);
    expect(handleRect.bottom).toBeCloseTo(topRect.bottom, 0);
    expect(bottomRect.top).toBeCloseTo(topRect.bottom, 0);
    expect(getComputedStyle(handle).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('fills the gap between panels with the divider handle and grip', async () => {
    const { group, zones } = createGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);

    const [left, right] = zones as [LmPanelZone, LmPanelZone];
    const handle = left.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    const grip = left.shadowRoot?.querySelector<HTMLElement>('[part~="resize-grip"]');
    const scroller = left.shadowRoot?.querySelector<HTMLElement>('lm-scrollbar');
    if (!handle || !grip || !scroller) throw new Error('Missing resize elements');

    const gap = parseFloat(getComputedStyle(left).paddingInlineEnd);
    const handleRect = handle.getBoundingClientRect();
    const leftRect = left.getBoundingClientRect();
    const rightRect = right.getBoundingClientRect();

    expect(getComputedStyle(grip).display).toBe('none');
    expect(gap).toBeGreaterThanOrEqual(6);
    expect(handleRect.width).toBeCloseTo(gap, 0);
    expect(handleRect.left).toBeCloseTo(leftRect.right - gap, 0);
    expect(handleRect.right).toBeCloseTo(leftRect.right, 0);
    expect(rightRect.left).toBeCloseTo(leftRect.right, 0);
    expect(getComputedStyle(handle).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(handle, '::after').content).toBe('none');
    expect(scroller.getBoundingClientRect().right).toBeLessThanOrEqual(handleRect.left + 0.5);

    const dotShadow = getComputedStyle(grip, '::before').boxShadow;
    expect(dotShadow).toContain('-4px');
    expect(dotShadow).toContain('4px');

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + handleRect.width / 2,
        clientY: handleRect.top + handleRect.height / 2,
      }),
    );

    expect(left.hasAttribute('data-resizing')).toBe(true);
    expect(getComputedStyle(grip).display).toBe('block');

    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(left.hasAttribute('data-resizing')).toBe(false);
    expect(getComputedStyle(grip).display).toBe('none');
  });

  it('stacks sections with aligned chrome and no overlap', async () => {
    const { group, zones } = createStackGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);

    expect(zones.map((zone) => zone.size)).toEqual([
      expect.closeTo(33.33, 1),
      expect.closeTo(33.33, 1),
      expect.closeTo(33.33, 1),
    ]);
    expect(zones[0]?.resizeHandle).toBe('vertical');
    expect(zones[2]?.resizeHandle).toBe('');

    const first = zones[0]!;
    const second = zones[1]!;
    const firstRect = first.getBoundingClientRect();
    const secondRect = second.getBoundingClientRect();
    const strip = first.tabStripRect;
    const panel = first.querySelector('lm-panel');
    const content = panel?.querySelector<HTMLElement>('div');
    if (!strip || !content) throw new Error('Missing zone chrome');

    expect(strip.height).toBeCloseTo(40, 0);
    expect(stackCollapse(first).getBoundingClientRect().height).toBeCloseTo(strip.height, 0);
    expect(parseFloat(getComputedStyle(first).paddingBlockEnd)).toBe(6);
    expect(firstRect.bottom).toBeCloseTo(secondRect.top, 0);
    expect(content.getBoundingClientRect().left).toBeCloseTo(firstRect.left + 8, 0);
    expect(content.getBoundingClientRect().right).toBeLessThanOrEqual(firstRect.right - 8);
  });

  it('animates a stack section closed without covering its sibling', async () => {
    const { group, zones } = createStackGroup('500ms');
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const first = zones[0]!;
    const second = zones[1]!;
    const trigger = stackCollapse(first);
    const fullHeight = first.getBoundingClientRect().height;
    const chromeHeight = zoneChromeHeight(first);
    const gap = parseFloat(getComputedStyle(first).paddingBlockEnd);

    trigger.click();
    await sleep(30);

    const animations = first.getAnimations();
    expect(animations.length).toBeGreaterThan(0);
    for (const animation of animations) {
      animation.pause();
      await animation.ready;
      animation.currentTime = 100;
    }
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const mid = first.getBoundingClientRect();
    expect(mid.height).toBeGreaterThan(chromeHeight + gap);
    expect(mid.height).toBeLessThan(fullHeight);
    expect(first.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      second.getBoundingClientRect().top + 1,
    );

    for (const animation of animations) animation.play();
    await sleep(560);
    expect(first.getBoundingClientRect().height).toBeCloseTo(chromeHeight + gap, 0);
    expect(first.shadowRoot?.querySelector('[part~="panels"]')?.hasAttribute('hidden')).toBe(true);
    expect(first.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      second.getBoundingClientRect().top + 1,
    );

    trigger.click();
    await sleep(560);
    expect(first.size).toBeCloseTo(33.33, 1);
    expect(second.size).toBeCloseTo(33.33, 1);
    expect(first.getBoundingClientRect().height).toBeCloseTo(
      second.getBoundingClientRect().height,
      0,
    );
  });

  it('includes the zone heading in the collapsed section height', async () => {
    const { group, zones } = createStackGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const first = zones[0]!;
    const headingHeight = first.headingRect?.height ?? 0;
    const chromeHeight = first.chromeRect?.height ?? 0;
    const gap = parseFloat(getComputedStyle(first).paddingBlockEnd);

    expect(headingHeight).toBeGreaterThan(0);
    stackCollapse(first).click();
    await sleep(30);

    expect(first.getBoundingClientRect().height).toBeCloseTo(headingHeight + chromeHeight + gap, 0);
  });

  it('reapplies the collapsed height when the zone heading grows', async () => {
    const { group, zones } = createStackGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const first = zones[0]!;
    stackCollapse(first).click();
    await sleep(30);
    const before = first.getBoundingClientRect().height;

    const custom = document.createElement('div');
    custom.setAttribute('slot', 'heading');
    custom.style.blockSize = '40px';
    custom.textContent = 'Tall heading';
    first.append(custom);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await sleep(30);

    const headingHeight = first.headingRect?.height ?? 0;
    const chromeHeight = first.chromeRect?.height ?? 0;
    const gap = parseFloat(getComputedStyle(first).paddingBlockEnd);
    const after = first.getBoundingClientRect().height;

    expect(after).toBeGreaterThan(before);
    expect(after).toBeCloseTo(headingHeight + chromeHeight + gap, 0);
  });

  it('resizes stack sections with the pointer', async () => {
    const { group, zones } = createStackGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const first = zones[0]!;
    const second = zones[1]!;
    const onResize = vi.fn();
    group.addEventListener('lm-panel-resize', onResize);
    const handle = first.shadowRoot?.querySelector<HTMLElement>('[part~="resize-handle"]');
    if (!handle) throw new Error('Missing section resize handle');
    const rect = handle.getBoundingClientRect();
    const before = first.getBoundingClientRect().height;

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
        clientY: rect.top + 4 + 40,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    expect(first.getBoundingClientRect().height).toBeGreaterThan(before);
    expect(second.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      first.getBoundingClientRect().bottom - 1,
    );
    expect(onResize).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: expect.objectContaining({ orientation: 'vertical' }),
      }),
    );
  });

  it('moves focus between section collapse controls', async () => {
    const { group, zones } = createStackGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const first = stackCollapse(zones[0]!);
    const second = stackCollapse(zones[1]!);
    first.focus();

    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }),
    );

    expect(document.activeElement).toBe(zones[1]);
    expect(zones[1]?.shadowRoot?.activeElement).toBe(second);
  });

  it('inserts a new stack section when a tab drops on another section edge', async () => {
    const root = document.createElement('lm-panel-group') as LmPanelGroup;
    root.relocatable = true;
    root.style.inlineSize = '600px';
    root.style.blockSize = '400px';
    root.innerHTML = `
      <lm-panel-group layout="stack">
        <lm-panel-zone name="a" label="A" collapsible>
          <lm-panel name="a1" heading="A1"><p>A1</p></lm-panel>
        </lm-panel-zone>
        <lm-panel-zone name="b" label="B" collapsible>
          <lm-panel name="b1" heading="B1"><p>B1</p></lm-panel>
        </lm-panel-zone>
      </lm-panel-group>
    `;
    document.body.append(root);
    const group = root.querySelector<LmPanelGroup>('lm-panel-group')!;
    const zones = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await Promise.all([
      root.updateComplete,
      group.updateComplete,
      ...zones.map((zone) => zone.updateComplete),
    ]);
    const [source, target] = zones as [LmPanelZone, LmPanelZone];
    const handle = zoneDragHandle(source);
    const handleRect = handle.getBoundingClientRect();
    const contentRect = target.contentRect;
    if (!contentRect) throw new Error('Missing target content');
    const onSplit = vi.fn();
    root.addEventListener('lm-panel-split', onSplit);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + 4,
        clientY: handleRect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: contentRect.left + contentRect.width / 2,
        clientY: contentRect.top + 5,
      }),
    );
    await sleep(60);
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await group.updateComplete;
    await root.updateComplete;

    expect(root.querySelectorAll('lm-panel-group')).toHaveLength(1);
    expect([...group.children].filter((child) => child.localName === 'lm-panel-zone')).toHaveLength(
      3,
    );
    const created = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')].find(
      (zone) => zone !== source && zone !== target,
    );
    expect(created?.panels.map((panel) => panel.name)).toEqual(['a1']);
    expect(created?.nextElementSibling).toBe(target);
    expect(onSplit).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: expect.objectContaining({ target: 'b', side: 'top', orientation: 'vertical' }),
      }),
    );
  });

  it('inserts a new stack section when a tab drops in the middle of another section content', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.layout = 'stack';
    group.relocatable = true;
    group.style.inlineSize = '600px';
    group.style.blockSize = '400px';
    group.style.setProperty('--lm-panel-stack-duration', '0ms');
    group.innerHTML = `
      <lm-panel-zone name="a" label="A" collapsible>
        <lm-panel name="a1" heading="A1"><div style="height:120px">A1</div></lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="b" label="B" collapsible>
        <lm-panel name="b1" heading="B1"><div style="height:120px">B1</div></lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    const zones = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const [source, target] = zones as [LmPanelZone, LmPanelZone];
    const handle = zoneDragHandle(source);
    const handleRect = handle.getBoundingClientRect();
    const contentRect = target.contentRect;
    if (!contentRect) throw new Error('Missing target content');
    const onSplit = vi.fn();
    group.addEventListener('lm-panel-split', onSplit);

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + 4,
        clientY: handleRect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: contentRect.left + contentRect.width / 2,
        clientY: contentRect.top + contentRect.height / 2,
      }),
    );
    await sleep(80);
    expect(target.getAttribute('data-drop-split')).not.toBeNull();
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await group.updateComplete;

    const sections = [...group.children].filter(
      (child): child is LmPanelZone => child.localName === 'lm-panel-zone',
    );
    expect(sections).toHaveLength(3);
    const created = sections.find((zone) => zone !== source && zone !== target);
    expect(created?.panels.map((panel) => panel.name)).toEqual(['a1']);
    expect(onSplit).toHaveBeenCalledWith(
      expect.objectContaining({
        detail: expect.objectContaining({ target: 'b', orientation: 'vertical' }),
      }),
    );
  });

  it('honors a custom divider size in stack sections and after a split', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.layout = 'stack';
    group.relocatable = true;
    group.style.inlineSize = '600px';
    group.style.blockSize = '400px';
    group.style.setProperty('--lm-panel-stack-duration', '0ms');
    group.style.setProperty('--lm-panel-divider-size', '10px');
    group.innerHTML = `
      <lm-panel-zone name="a" label="A" collapsible>
        <lm-panel name="a1" heading="A1"><div style="height:120px">A1</div></lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="b" label="B" collapsible>
        <lm-panel name="b1" heading="B1"><div style="height:120px">B1</div></lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    const zones = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const [source, target] = zones as [LmPanelZone, LmPanelZone];
    expect(parseFloat(getComputedStyle(source).paddingBlockEnd)).toBe(10);
    expect(parseFloat(getComputedStyle(target).paddingBlockEnd)).toBe(0);

    const handle = zoneDragHandle(source);
    const handleRect = handle.getBoundingClientRect();
    const contentRect = target.contentRect;
    if (!contentRect) throw new Error('Missing target content');
    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + 4,
        clientY: handleRect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: contentRect.left + contentRect.width / 2,
        clientY: contentRect.top + contentRect.height / 2,
      }),
    );
    await sleep(80);
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await group.updateComplete;

    const sections = [...group.children].filter(
      (child): child is LmPanelZone => child.localName === 'lm-panel-zone',
    );
    expect(sections).toHaveLength(3);
    for (const section of sections.slice(0, -1)) {
      expect(parseFloat(getComputedStyle(section).paddingBlockEnd)).toBe(10);
    }
    expect(parseFloat(getComputedStyle(sections.at(-1)!).paddingBlockEnd)).toBe(0);
  });

  it('expands a collapsed stack section when a panel is dropped into it', async () => {
    const group = document.createElement('lm-panel-group') as LmPanelGroup;
    group.layout = 'stack';
    group.relocatable = true;
    group.style.inlineSize = '600px';
    group.style.blockSize = '400px';
    group.innerHTML = `
      <lm-panel-zone name="a" label="A" collapsible>
        <lm-panel name="a1" heading="A1"><p>A1</p></lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="b" label="B" collapsible collapsed>
        <lm-panel name="b1" heading="B1"><p>B1</p></lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(group);
    const zones = [...group.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);
    const [source, target] = zones as [LmPanelZone, LmPanelZone];
    const handle = zoneDragHandle(source);
    const handleRect = handle.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    handle.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        composed: true,
        button: 0,
        isPrimary: true,
        clientX: handleRect.left + 4,
        clientY: handleRect.top + 8,
      }),
    );
    document.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: targetRect.left + targetRect.width / 2,
        clientY: targetRect.top + targetRect.height / 2,
      }),
    );
    document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await group.updateComplete;
    await target.updateComplete;

    expect(target.collapsed).toBe(false);
    expect(target.panels.map((panel) => panel.name)).toEqual(['b1', 'a1']);
  });

  it('has no axe violations in stack layout', async () => {
    const { group, zones } = createStackGroup();
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);

    await expectAxeClean();
  });

  it('updates the localized handle label and supports RTL, mobile and accessibility CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const { group, zones } = createGroup();
    group.style.inlineSize = '100%';
    await Promise.all([group.updateComplete, ...zones.map((zone) => zone.updateComplete)]);

    const handle = group.shadowRoot?.querySelector('[part~="resize-handle"]');
    expect(handle?.getAttribute('aria-label')).toBe('Resize panels');
    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await group.updateComplete;
    expect(handle?.getAttribute('aria-label')).toBe('Redimensionar paneles');
    expect(group.matches(':dir(rtl)')).toBe(true);
    expect(group.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = panelGroupStyles.cssText;
    expect(styles).toContain('padding-inline-end');
    expect(styles).toContain('inset-inline-start');
    expect(styles).toContain('prefers-reduced-motion: no-preference');
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
