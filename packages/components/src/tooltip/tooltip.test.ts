import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './tooltip.js';
import type { LmTooltip } from './tooltip.js';

function createTooltip(
  options: { openDelay?: number; closeDelay?: number; trigger?: string } = {},
) {
  const main = document.createElement('main');
  const tooltip = document.createElement('lm-tooltip') as LmTooltip;
  tooltip.content = 'Helpful text';
  tooltip.openDelay = options.openDelay ?? 0;
  tooltip.closeDelay = options.closeDelay ?? 0;
  if (options.trigger) tooltip.trigger = options.trigger as LmTooltip['trigger'];

  const button = document.createElement('button');
  button.textContent = 'Trigger';
  tooltip.append(button);
  main.append(tooltip);
  document.body.append(main);
  return { tooltip, button };
}

function event(type: string): Event {
  return new Event(type, { bubbles: true });
}

function descriptionFor(button: HTMLElement): HTMLElement | null {
  const id = button.getAttribute('aria-describedby');
  return id ? document.getElementById(id) : null;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('lm-tooltip', () => {
  it('opens on hover and exposes the description to the trigger', async () => {
    const { tooltip, button } = createTooltip();
    await tooltip.updateComplete;

    button.dispatchEvent(event('pointerenter'));
    vi.runAllTimers();
    await tooltip.updateComplete;

    expect(tooltip.open).toBe(true);
    const surface = tooltip.shadowRoot?.querySelector('[part="tooltip"]');
    expect(surface?.getAttribute('role')).toBe('tooltip');
    expect(surface?.textContent).toContain('Helpful text');

    const description = descriptionFor(button);
    expect(description).not.toBeNull();
    expect(description?.textContent).toBe('Helpful text');
  });

  it('closes after leaving and removes only its own description', async () => {
    const { tooltip, button } = createTooltip();
    button.setAttribute('aria-describedby', 'external-help');
    await tooltip.updateComplete;

    button.dispatchEvent(event('pointerenter'));
    vi.runAllTimers();
    await tooltip.updateComplete;
    expect(button.getAttribute('aria-describedby')).toContain('external-help');

    button.dispatchEvent(event('pointerleave'));
    vi.runAllTimers();
    await tooltip.updateComplete;

    expect(tooltip.open).toBe(false);
    expect(button.getAttribute('aria-describedby')).toBe('external-help');
  });

  it('opens on focus', async () => {
    const { tooltip, button } = createTooltip();
    await tooltip.updateComplete;

    button.dispatchEvent(event('focusin'));
    vi.runAllTimers();
    await tooltip.updateComplete;

    expect(tooltip.open).toBe(true);
  });

  it('toggles when trigger is click', async () => {
    const { tooltip, button } = createTooltip({ trigger: 'click' });
    await tooltip.updateComplete;

    button.dispatchEvent(event('click'));
    vi.runAllTimers();
    await tooltip.updateComplete;
    expect(tooltip.open).toBe(true);

    button.dispatchEvent(event('click'));
    vi.runAllTimers();
    await tooltip.updateComplete;
    expect(tooltip.open).toBe(false);
  });

  it('does not open when disabled', async () => {
    const { tooltip } = createTooltip();
    tooltip.disabled = true;
    await tooltip.updateComplete;

    tooltip.firstElementChild?.dispatchEvent(event('pointerenter'));
    vi.runAllTimers();
    await tooltip.updateComplete;

    expect(tooltip.open).toBe(false);
  });

  it('cancels a pending open timer when disabled', async () => {
    const { tooltip, button } = createTooltip({ openDelay: 100 });
    await tooltip.updateComplete;

    button.dispatchEvent(event('pointerenter'));
    tooltip.disabled = true;
    await tooltip.updateComplete;

    vi.runAllTimers();
    await tooltip.updateComplete;

    expect(tooltip.open).toBe(false);
  });

  it('removes its description when disconnected while open', async () => {
    const { tooltip } = createTooltip();
    await tooltip.updateComplete;

    tooltip.show();
    await tooltip.updateComplete;

    const button = tooltip.querySelector('button') as HTMLButtonElement;
    expect(button.hasAttribute('aria-describedby')).toBe(true);

    tooltip.remove();

    expect(button.hasAttribute('aria-describedby')).toBe(false);
  });

  it('renders the content property instead of the content slot', async () => {
    const { tooltip } = createTooltip();
    const slotted = document.createElement('span');
    slotted.slot = 'content';
    slotted.textContent = 'SLOT';
    tooltip.append(slotted);
    await tooltip.updateComplete;

    tooltip.show();
    await tooltip.updateComplete;

    const surface = tooltip.shadowRoot?.querySelector('[part="tooltip"]');
    expect(surface?.textContent).toContain('Helpful text');
    expect(surface?.textContent).not.toContain('SLOT');
  });
});
