import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import './tooltip.js';
import type { LmTooltip } from './tooltip.js';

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
    expect(button.getAttribute('aria-describedby')).toBe(surface?.id);

    await userEvent.unhover(button);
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
