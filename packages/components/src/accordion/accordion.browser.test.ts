import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './accordion.js';
import './accordion-item.js';
import type { LmAccordion } from './accordion.js';
import type { LmAccordionItem } from './accordion-item.js';

function createAccordion(): { accordion: LmAccordion; items: LmAccordionItem[] } {
  const main = document.createElement('main');
  const accordion = document.createElement('lm-accordion') as LmAccordion;
  accordion.innerHTML = `
    <lm-accordion-item label="First"><p>First body</p></lm-accordion-item>
    <lm-accordion-item label="Second"><p>Second body</p></lm-accordion-item>
    <lm-accordion-item label="Third"><p>Third body</p></lm-accordion-item>
  `;
  main.append(accordion);
  document.body.append(main);
  return {
    accordion,
    items: [...accordion.querySelectorAll('lm-accordion-item')] as LmAccordionItem[],
  };
}

function header(item: LmAccordionItem | undefined): HTMLButtonElement | null {
  return item?.shadowRoot?.querySelector<HTMLButtonElement>('button') ?? null;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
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

  it('toggles with the keyboard and moves focus between headers', async () => {
    const { items } = createAccordion();
    await Promise.all(items.map((item) => item.updateComplete));

    header(items[0])?.focus();
    await userEvent.keyboard('{Enter}');
    await items[0]!.updateComplete;
    expect(items[0]!.open).toBe(true);

    await userEvent.keyboard('{ArrowDown}');
    expect(items[1]!.shadowRoot?.activeElement).toBe(header(items[1]));

    await userEvent.keyboard('{Home}');
    expect(items[0]!.shadowRoot?.activeElement).toBe(header(items[0]));

    await userEvent.keyboard('{End}');
    expect(items[2]!.shadowRoot?.activeElement).toBe(header(items[2]));
  });

  it('animates the panel height when opening and closing', async () => {
    const { items } = createAccordion();
    await Promise.all(items.map((item) => item.updateComplete));
    const panel = items[0]!.shadowRoot?.querySelector<HTMLElement>('[part~="panel"]');
    if (!panel) throw new Error('Missing panel');

    expect(panel.getBoundingClientRect().height).toBe(0);
    expect(panel.hasAttribute('inert')).toBe(true);

    header(items[0])?.click();
    await items[0]!.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 250));

    expect(panel.getBoundingClientRect().height).toBeGreaterThan(0);
    expect(panel.hasAttribute('inert')).toBe(false);

    header(items[0])?.click();
    await items[0]!.updateComplete;
    expect(panel.hasAttribute('inert')).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 250));

    expect(panel.getBoundingClientRect().height).toBe(0);
  });

  it('closes the previous panel in single mode', async () => {
    const { items } = createAccordion();
    await Promise.all(items.map((item) => item.updateComplete));

    header(items[0])?.click();
    await items[0]!.updateComplete;
    header(items[1])?.click();
    await Promise.all(items.map((item) => item.updateComplete));

    expect(items[0]!.open).toBe(false);
    expect(items[1]!.open).toBe(true);
  });
});
