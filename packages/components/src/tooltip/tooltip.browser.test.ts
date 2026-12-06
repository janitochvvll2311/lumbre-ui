import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import './tooltip.js';
import type { LmTooltip } from './tooltip.js';
import '../button/button.js';
import type { LmButton } from '../button/button.js';

interface AriaElementReflection {
  ariaDescribedByElements?: Element[];
}

function createTooltip(): { tooltip: LmTooltip; button: HTMLButtonElement } {
  const main = document.createElement('main');
  const tooltip = document.createElement('lm-tooltip') as LmTooltip;
  tooltip.content = 'Helpful text';
  tooltip.openDelay = 0;
  tooltip.closeDelay = 0;

  const button = document.createElement('button');
  button.textContent = 'Trigger';
  tooltip.append(button);
  main.append(tooltip);
  document.body.append(main);
  return { tooltip, button };
}

function descriptionOf(element: HTMLElement): Element | null {
  if ('ariaDescribedByElements' in element) {
    const reflected = element as HTMLElement & AriaElementReflection;
    if (reflected.ariaDescribedByElements?.length) {
      return reflected.ariaDescribedByElements[0] ?? null;
    }
  }

  const id = element.getAttribute('aria-describedby');
  return id ? document.getElementById(id) : null;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-tooltip in the browser', () => {
  it('shows the tooltip on hover and hover out hides it', async () => {
    const { tooltip, button } = createTooltip();
    await tooltip.updateComplete;

    await userEvent.hover(button);
    await new Promise((resolve) => setTimeout(resolve, 20));
    await tooltip.updateComplete;

    const surface = tooltip.shadowRoot?.querySelector('[part="tooltip"]');
    expect(tooltip.open).toBe(true);
    expect(surface?.textContent).toContain('Helpful text');
    expect(descriptionOf(button)?.textContent).toBe('Helpful text');

    await userEvent.unhover(button);
    await new Promise((resolve) => setTimeout(resolve, 20));
    await tooltip.updateComplete;
    expect(tooltip.open).toBe(false);
  });

  it('preserves existing aria-describedby ids', async () => {
    const { tooltip, button } = createTooltip();
    button.setAttribute('aria-describedby', 'external-help');
    await tooltip.updateComplete;

    tooltip.show(button);
    await tooltip.updateComplete;

    const ids = button.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
    expect(ids).toContain('external-help');
    expect(ids).toHaveLength(2);

    tooltip.hide();
    await tooltip.updateComplete;

    expect(button.getAttribute('aria-describedby')).toBe('external-help');
  });

  it('describes the real focusable element inside a delegating host', async () => {
    const tooltip = document.createElement('lm-tooltip') as LmTooltip;
    tooltip.content = 'Helpful text';
    tooltip.openDelay = 0;
    const button = document.createElement('lm-button') as LmButton;
    button.textContent = 'Copy';
    tooltip.append(button);
    document.body.append(tooltip);
    await tooltip.updateComplete;
    await button.updateComplete;

    tooltip.show(button);
    await tooltip.updateComplete;

    const inner = button.shadowRoot?.querySelector('button');
    expect(inner).not.toBeNull();
    if (!inner) return;

    const description = descriptionOf(inner);
    expect(description?.textContent).toBe('Helpful text');
  });

  it('closes a click tooltip when interacting outside', async () => {
    const { tooltip, button } = createTooltip();
    tooltip.trigger = 'click';
    await tooltip.updateComplete;

    await userEvent.click(button);
    await tooltip.updateComplete;
    expect(tooltip.open).toBe(true);

    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    await new Promise((resolve) => setTimeout(resolve, 20));
    await tooltip.updateComplete;

    expect(tooltip.open).toBe(false);
  });

  it('has no axe violations while open', async () => {
    const { tooltip, button } = createTooltip();
    await tooltip.updateComplete;

    tooltip.show(button);
    await tooltip.updateComplete;

    await expectAxeClean();
  });
});
