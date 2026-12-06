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

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('lm-tooltip', () => {
  it('opens on hover and links the trigger with aria-describedby', async () => {
    const { tooltip, button } = createTooltip();
    await tooltip.updateComplete;

    button.dispatchEvent(event('pointerenter'));
    vi.runAllTimers();
    await tooltip.updateComplete;

    expect(tooltip.open).toBe(true);
    const surface = tooltip.shadowRoot?.querySelector('[part="tooltip"]');
    expect(surface?.getAttribute('role')).toBe('tooltip');
    expect(surface?.textContent).toContain('Helpful text');
    expect(button.getAttribute('aria-describedby')).toBe(surface?.id);
  });

  it('closes after leaving and removes the description', async () => {
    const { tooltip, button } = createTooltip();
    await tooltip.updateComplete;

    button.dispatchEvent(event('pointerenter'));
    vi.runAllTimers();
    await tooltip.updateComplete;

    button.dispatchEvent(event('pointerleave'));
    vi.runAllTimers();
    await tooltip.updateComplete;

    expect(tooltip.open).toBe(false);
    expect(button.hasAttribute('aria-describedby')).toBe(false);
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
});
