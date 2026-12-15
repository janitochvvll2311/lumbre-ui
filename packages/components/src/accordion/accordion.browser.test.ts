import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './accordion.js';
import '../details/details.js';
import type { LmAccordion } from './accordion.js';
import type { LmDetails } from '../details/details.js';
import { accordionStyles } from './accordion.styles.js';
import { detailsStyles } from '../details/details.styles.js';

function createAccordion(): { accordion: LmAccordion; items: LmDetails[] } {
  const main = document.createElement('main');
  const accordion = document.createElement('lm-accordion') as LmAccordion;
  accordion.innerHTML = `
    <lm-details label="First"><p>First body</p></lm-details>
    <lm-details label="Second"><p>Second body</p></lm-details>
    <lm-details label="Third"><p>Third body</p></lm-details>
  `;
  main.append(accordion);
  document.body.append(main);
  return {
    accordion,
    items: [...accordion.querySelectorAll('lm-details')] as LmDetails[],
  };
}

function summary(item: LmDetails | undefined): HTMLElement | null {
  return item?.shadowRoot?.querySelector<HTMLElement>('summary') ?? null;
}

function nextTask(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-accordion in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const { accordion, items } = createAccordion();
    items[0]!.open = true;
    await Promise.all(items.map((item) => item.updateComplete));

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await accordion.updateComplete;
      await expectAxeClean();
    }
  });

  it('toggles with the keyboard and moves focus between summaries', async () => {
    const { items } = createAccordion();
    await Promise.all(items.map((item) => item.updateComplete));

    summary(items[0])?.focus();
    await userEvent.keyboard('{Enter}');
    await items[0]!.updateComplete;
    expect(items[0]!.open).toBe(true);

    await userEvent.keyboard('{ArrowDown}');
    expect(items[1]!.shadowRoot?.activeElement).toBe(summary(items[1]));

    await userEvent.keyboard('{Home}');
    expect(items[0]!.shadowRoot?.activeElement).toBe(summary(items[0]));

    await userEvent.keyboard('{End}');
    expect(items[2]!.shadowRoot?.activeElement).toBe(summary(items[2]));
  });

  it('closes the previous panel in single mode', async () => {
    const { items } = createAccordion();
    await Promise.all(items.map((item) => item.updateComplete));

    summary(items[0])?.click();
    await items[0]!.updateComplete;
    await nextTask();
    summary(items[1])?.click();
    await Promise.all(items.map((item) => item.updateComplete));
    await nextTask();

    expect(items[0]!.open).toBe(false);
    expect(items[1]!.open).toBe(true);
  });

  it('supports RTL, mobile widths, multiple mode and forced-colors/reduced-motion CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const { accordion, items } = createAccordion();
    accordion.multiple = true;
    await Promise.all([accordion.updateComplete, ...items.map((item) => item.updateComplete)]);

    summary(items[0])?.click();
    summary(items[1])?.click();
    await Promise.all(items.map((item) => item.updateComplete));
    await nextTask();

    expect(items[0]!.open).toBe(true);
    expect(items[1]!.open).toBe(true);
    expect(accordion.matches(':dir(rtl)')).toBe(true);
    expect(accordion.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = `${accordionStyles.cssText}\n${detailsStyles.cssText}`;
    expect(styles).toContain('border-inline-end');
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
  });
});
