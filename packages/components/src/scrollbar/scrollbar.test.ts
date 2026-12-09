import { afterEach, describe, expect, it } from 'vitest';
import './scrollbar.js';
import type { LmScrollbar } from './scrollbar.js';

function createScrollbar(): LmScrollbar {
  const element = document.createElement('lm-scrollbar') as LmScrollbar;
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-scrollbar', () => {
  it('renders a focusable viewport with a default slot', async () => {
    const element = createScrollbar();
    element.textContent = 'Scrollable content';
    await element.updateComplete;

    const viewport = element.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]');
    const slot = element.shadowRoot?.querySelector('slot');
    expect(viewport?.tabIndex).toBe(0);
    expect(slot).not.toBeNull();
    expect(element.textContent).toBe('Scrollable content');
  });

  it('exposes a labelled region when label is set', async () => {
    const element = createScrollbar();
    element.label = 'Activity log';
    await element.updateComplete;

    const viewport = element.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]');
    expect(viewport?.getAttribute('role')).toBe('region');
    expect(viewport?.getAttribute('aria-label')).toBe('Activity log');
  });

  it('omits the region role without a label', async () => {
    const element = createScrollbar();
    await element.updateComplete;

    const viewport = element.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]');
    expect(viewport?.hasAttribute('role')).toBe(false);
    expect(viewport?.hasAttribute('aria-label')).toBe(false);
  });

  it('can keep the viewport out of the tab order', async () => {
    const element = createScrollbar();
    element.focusable = false;
    await element.updateComplete;

    const viewport = element.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]');
    expect(viewport?.tabIndex).toBe(-1);
  });
});
