import { afterEach, describe, expect, it, vi } from 'vitest';
import './accordion.js';
import './accordion-item.js';
import type { LmAccordion } from './accordion.js';
import type { LmAccordionItem } from './accordion-item.js';

function createAccordion(multiple = false): {
  accordion: LmAccordion;
  items: LmAccordionItem[];
} {
  const accordion = document.createElement('lm-accordion') as LmAccordion;
  accordion.multiple = multiple;
  accordion.innerHTML = `
    <lm-accordion-item label="First"><p>First body</p></lm-accordion-item>
    <lm-accordion-item label="Second"><p>Second body</p></lm-accordion-item>
    <lm-accordion-item label="Third" disabled><p>Third body</p></lm-accordion-item>
  `;
  document.body.append(accordion);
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
});

describe('lm-accordion-item', () => {
  it('wires the header button to the panel', async () => {
    const { items } = createAccordion();
    const item = items[0]!;
    await item.updateComplete;

    const button = header(item);
    const panel = item.shadowRoot?.querySelector('[part="panel"]');
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(button?.getAttribute('aria-controls')).toBe(panel?.id);
    expect(panel?.getAttribute('role')).toBe('region');
    expect(panel?.getAttribute('aria-labelledby')).toBe(button?.id);
    expect(panel?.hasAttribute('hidden')).toBe(true);

    button?.click();
    await item.updateComplete;
    expect(item.open).toBe(true);
    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(panel?.hasAttribute('hidden')).toBe(false);
  });

  it('emits open and close events', async () => {
    const { items } = createAccordion();
    const item = items[0]!;
    await item.updateComplete;
    const onOpen = vi.fn();
    const onClose = vi.fn();
    item.addEventListener('lm-open', onOpen);
    item.addEventListener('lm-close', onClose);

    item.toggle();
    await item.updateComplete;
    item.toggle();
    await item.updateComplete;

    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignores toggles when disabled and clamps the heading level', async () => {
    const { items } = createAccordion();
    const disabled = items[2]!;
    disabled.headingLevel = 9;
    await disabled.updateComplete;

    header(disabled)?.click();
    await disabled.updateComplete;

    expect(disabled.open).toBe(false);
    expect(header(disabled)?.disabled).toBe(true);
    expect(disabled.shadowRoot?.querySelector('[part="heading"]')?.getAttribute('aria-level')).toBe(
      '6',
    );
  });

  it('materializes lazy content only when first opened', async () => {
    const item = document.createElement('lm-accordion-item') as LmAccordionItem;
    item.label = 'Lazy';
    item.lazy = true;
    item.innerHTML = '<template><p class="lazy-body">Heavy</p></template>';
    document.body.append(item);
    await item.updateComplete;

    expect(item.querySelector('.lazy-body')).toBeNull();

    item.open = true;
    await item.updateComplete;

    expect(item.querySelector('.lazy-body')?.textContent).toBe('Heavy');
    expect(item.querySelector('template')).toBeNull();
  });
});

describe('lm-accordion', () => {
  it('keeps a single open item by default', async () => {
    const { items } = createAccordion();
    const [first, second] = items;
    await Promise.all(items.map((item) => item.updateComplete));

    first!.toggle();
    await first!.updateComplete;
    second!.toggle();
    await second!.updateComplete;
    await first!.updateComplete;

    expect(second!.open).toBe(true);
    expect(first!.open).toBe(false);
  });

  it('allows several open items in multiple mode', async () => {
    const { items } = createAccordion(true);
    await Promise.all(items.map((item) => item.updateComplete));

    items[0]!.toggle();
    items[1]!.toggle();
    await Promise.all([items[0]!.updateComplete, items[1]!.updateComplete]);

    expect(items[0]!.open).toBe(true);
    expect(items[1]!.open).toBe(true);
  });

  it('closes extra items when switching back to single mode', async () => {
    const { accordion, items } = createAccordion(true);
    await Promise.all(items.map((item) => item.updateComplete));
    items[0]!.open = true;
    items[1]!.open = true;
    await Promise.all(items.map((item) => item.updateComplete));

    accordion.multiple = false;
    await accordion.updateComplete;
    await Promise.all(items.map((item) => item.updateComplete));

    expect(items[0]!.open).toBe(true);
    expect(items[1]!.open).toBe(false);
  });

  it('moves focus with Arrow, Home and End', async () => {
    const { accordion, items } = createAccordion();
    await Promise.all(items.map((item) => item.updateComplete));
    items[0]!.focusHeader();

    const press = (item: LmAccordionItem, key: string) => {
      header(item)?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
      );
    };

    press(items[0]!, 'ArrowDown');
    expect(items[1]!.shadowRoot?.activeElement).toBe(header(items[1]));
    press(items[1]!, 'End');
    expect(items[1]!.shadowRoot?.activeElement).toBe(header(items[1]));
    // The disabled third item is skipped, so End stays on the second header.
    press(items[1]!, 'Home');
    expect(items[0]!.shadowRoot?.activeElement).toBe(header(items[0]));
    expect(accordion.items).toHaveLength(3);
  });
});
