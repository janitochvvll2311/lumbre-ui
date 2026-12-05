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
      </div>`,
    });
  }
}

defineElement('test-floating-surface', TestFloating);

function createFloating(): TestFloating {
  const element = document.createElement('test-floating-surface') as TestFloating;
  document.body.append(element);
  return element;
}

function createAnchor(left: number, top: number): HTMLButtonElement {
  const anchor = document.createElement('button');
  anchor.textContent = 'Anchor';
  anchor.style.cssText = `position: fixed; left: ${left}px; top: ${top}px; inline-size: 40px; block-size: 20px;`;
  document.body.append(anchor);
  return anchor;
}

async function openWith(element: TestFloating, anchor: Parameters<FloatingController['show']>[0]) {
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
