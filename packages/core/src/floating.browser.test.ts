import { afterEach, describe, expect, it } from 'vitest';
import { html } from 'lit';
import { defineElement } from './define-element.js';
import { FloatingController, floatingStyles, renderFloatingSurface } from './floating.js';
import { LumbreElement } from './lumbre-element.js';

class TestFloating extends LumbreElement {
  static styles = floatingStyles;

  readonly floating = new FloatingController(this, {
    presentation: 'popover',
    placement: 'bottom-start',
    offset: 8,
    margin: 8,
  });

  protected render() {
    return renderFloatingSurface(this.floating, {
      content: html`<div class="panel" style="inline-size: 200px; block-size: 100px">
        <button>One</button>
        <button>Two</button>
        <button>Three</button>
      </div>`,
    });
  }
}

defineElement('test-floating-surface', TestFloating);

class TestSlottedFloating extends LumbreElement {
  static styles = floatingStyles;

  readonly floating = new FloatingController(this, {
    presentation: 'popover',
    placement: 'bottom-start',
  });

  protected render() {
    return renderFloatingSurface(this.floating);
  }
}

defineElement('test-slotted-floating-surface', TestSlottedFloating);

class TestMatchFloating extends LumbreElement {
  static styles = floatingStyles;

  readonly floating = new FloatingController(this, {
    presentation: 'popover',
    placement: 'bottom-end',
    matchAnchorWidth: true,
  });

  protected render() {
    return renderFloatingSurface(this.floating, {
      content: html`<div class="panel" style="inline-size: 50px; block-size: 40px"></div>`,
    });
  }
}

defineElement('test-match-floating-surface', TestMatchFloating);

interface FloatingElement extends HTMLElement {
  floating: FloatingController;
  updateComplete: Promise<boolean>;
}

function createFloating(): TestFloating {
  const element = document.createElement('test-floating-surface') as TestFloating;
  document.body.append(element);
  return element;
}

function createSlottedFloating(): TestSlottedFloating {
  const element = document.createElement('test-slotted-floating-surface') as TestSlottedFloating;
  element.innerHTML = `
    <div class="panel" style="inline-size: 200px; block-size: 100px">
      <button>One</button>
      <button>Two</button>
    </div>
  `;
  document.body.append(element);
  return element;
}

function createMatchFloating(): TestMatchFloating {
  const element = document.createElement('test-match-floating-surface') as TestMatchFloating;
  document.body.append(element);
  return element;
}

function createAnchor(left: number, top: number, width = 40, height = 20): HTMLButtonElement {
  const anchor = document.createElement('button');
  anchor.textContent = 'Anchor';
  anchor.style.cssText = `position: fixed; left: ${left}px; top: ${top}px; inline-size: ${width}px; block-size: ${height}px;`;
  document.body.append(anchor);
  return anchor;
}

async function openWith(
  element: FloatingElement,
  anchor: Parameters<FloatingController['show']>[0],
) {
  element.floating.show(anchor);
  await element.updateComplete;
  element.floating.reposition();
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
});

describe('FloatingController in the browser', () => {
  it('positions the surface below the anchor', async () => {
    const element = createFloating();
    const anchor = createAnchor(100, 100);

    await openWith(element, anchor);

    expect(element.floating.position).toMatchObject({ x: 100, y: 128, placement: 'bottom-start' });
    const surface = element.shadowRoot?.querySelector('.surface') as HTMLElement;
    const rect = surface.getBoundingClientRect();
    expect(rect.left).toBeCloseTo(100, 0);
    expect(rect.top).toBeCloseTo(128, 0);
  });

  it('flips above when there is no room below', async () => {
    const element = createFloating();
    const anchor = createAnchor(100, window.innerHeight - 30);

    await openWith(element, anchor);

    expect(element.floating.position?.placement).toBe('top-start');
    const surface = element.shadowRoot?.querySelector('.surface') as HTMLElement;
    expect(surface.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      anchor.getBoundingClientRect().top,
    );
  });

  it('clamps a point anchor inside the viewport', async () => {
    const element = createFloating();

    await openWith(element, { x: 2, y: 2 });

    expect(element.floating.position?.x).toBe(8);
    expect(element.floating.position?.y).toBe(10);
  });

  it('renders no backdrop in popover mode', async () => {
    const element = createFloating();
    const anchor = createAnchor(100, 100);

    await openWith(element, anchor);

    expect(element.shadowRoot?.querySelector('[part="backdrop"]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('renders a sheet with a backdrop, scroll lock and escape dismissal', async () => {
    const element = createFloating();
    const anchor = createAnchor(100, 100);
    element.floating.setPresentation('sheet');

    await openWith(element, anchor);

    expect(element.dataset.presentation).toBe('sheet');
    expect(element.floating.position?.placement).toBe('sheet');
    expect(element.shadowRoot?.querySelector('[part="backdrop"]')).not.toBeNull();
    expect(document.body.style.overflow).toBe('hidden');

    const rect = (
      element.shadowRoot?.querySelector('.surface') as HTMLElement
    ).getBoundingClientRect();
    expect(rect.width).toBeCloseTo(window.innerWidth, 0);

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }),
    );
    await element.updateComplete;

    expect(element.floating.open).toBe(false);
    expect(element.shadowRoot?.querySelector('[part="backdrop"]')).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('dismisses on outside pointer down and restores focus', async () => {
    const element = createFloating();
    const anchor = createAnchor(100, 100);
    anchor.focus();

    await openWith(element, anchor);

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    await element.updateComplete;

    expect(element.floating.open).toBe(false);
    expect(document.activeElement).toBe(anchor);
  });

  it('focuses the first focusable element on demand', async () => {
    const element = createFloating();
    const anchor = createAnchor(100, 100);

    await openWith(element, anchor);
    element.floating.focus();

    const firstButton = element.shadowRoot?.querySelector('button');
    expect(element.shadowRoot?.activeElement).toBe(firstButton);
  });

  it('focuses slotted content through the default slot', async () => {
    const element = createSlottedFloating();
    const anchor = createAnchor(100, 100);

    await openWith(element, anchor);
    element.floating.focus();

    expect(document.activeElement).toBe(element.querySelector('button'));
  });

  it('does not hijack Tab from a middle focusable', async () => {
    const element = createFloating();
    const anchor = createAnchor(100, 100);
    element.floating.setPresentation('sheet');

    await openWith(element, anchor);

    const buttons = element.shadowRoot?.querySelectorAll('button') ?? [];
    const middle = buttons[1] as HTMLButtonElement;
    middle.focus();

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true }),
    );

    expect(document.activeElement).toBe(element);
    expect(element.shadowRoot?.activeElement).toBe(middle);
  });

  it('applies the anchor width before clamping', async () => {
    const element = createMatchFloating();
    const anchor = createAnchor(window.innerWidth - 140, 100, 120, 20);

    await openWith(element, anchor);

    expect(element.floating.position?.width).toBeCloseTo(120, 0);
    const surface = element.shadowRoot?.querySelector('.surface') as HTMLElement;
    const rect = surface.getBoundingClientRect();
    expect(rect.width).toBeCloseTo(120, 0);
    expect(rect.right).toBeLessThanOrEqual(window.innerWidth - 8 + 1);
  });

  it('keeps focus inside the surface when trapping Tab in modal mode', async () => {
    const element = createFloating();
    const anchor = createAnchor(100, 100);
    element.floating.setPresentation('sheet');
    element.floating.show(anchor);
    await element.updateComplete;
    element.floating.reposition();

    const buttons = element.shadowRoot?.querySelectorAll('button') ?? [];
    const last = buttons[buttons.length - 1] as HTMLButtonElement;
    last.focus();

    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, composed: true }),
    );

    expect(element.shadowRoot?.activeElement).toBe(buttons[0]);
  });
});
