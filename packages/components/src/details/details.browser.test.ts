import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './details.js';
import type { LmDetails } from './details.js';
import { detailsStyles } from './details.styles.js';

function createDetails(label: string): LmDetails {
  const details = document.createElement('lm-details') as LmDetails;
  details.label = label;
  // Keep assertions deterministic: animations are covered separately.
  details.style.setProperty('--lm-details-duration', '0ms');
  details.innerHTML = `<p>${label} content</p>`;
  document.body.append(details);
  return details;
}

function native(details: LmDetails): HTMLDetailsElement {
  const element = details.shadowRoot?.querySelector('details');
  if (!element) throw new Error('Missing details');
  return element;
}

function nextTask(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

class ExclusiveGroup {
  constructor(private readonly items: LmDetails[]) {
    for (const item of items) item.addEventListener('lm-toggle', this.handleToggle);
  }

  dispose(): void {
    for (const item of this.items) item.removeEventListener('lm-toggle', this.handleToggle);
  }

  private readonly handleToggle = (event: Event): void => {
    const target = event.currentTarget as LmDetails;
    const detail = (event as CustomEvent<{ open: boolean }>).detail;
    if (!detail.open) return;
    for (const item of this.items) {
      if (item !== target) item.open = false;
    }
  };
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-details in the browser', () => {
  it('toggles with the native summary and emits lm-toggle', async () => {
    const details = createDetails('Account');
    const onToggle = vi.fn();
    details.addEventListener('lm-toggle', onToggle);
    await details.updateComplete;

    details.shadowRoot?.querySelector<HTMLElement>('summary')?.click();
    await details.updateComplete;
    await nextTask();

    expect(native(details).open).toBe(true);
    expect(details.open).toBe(true);
    expect(onToggle).toHaveBeenCalledWith(expect.objectContaining({ detail: { open: true } }));
  });

  it('supports exclusive single mode with a small external coordinator', async () => {
    const first = createDetails('First');
    const second = createDetails('Second');
    const group = new ExclusiveGroup([first, second]);
    await first.updateComplete;
    await second.updateComplete;

    first.shadowRoot?.querySelector<HTMLElement>('summary')?.click();
    await first.updateComplete;
    await nextTask();
    second.shadowRoot?.querySelector<HTMLElement>('summary')?.click();
    await second.updateComplete;
    await nextTask();

    expect(native(first).open).toBe(false);
    expect(native(second).open).toBe(true);
    group.dispose();
  });

  it('does not toggle when disabled', async () => {
    const details = createDetails('Account');
    details.disabled = true;
    await details.updateComplete;

    details.shadowRoot?.querySelector<HTMLElement>('summary')?.click();
    await details.updateComplete;
    await nextTask();

    expect(native(details).open).toBe(false);
  });

  it('has no axe violations', async () => {
    createDetails('Account');
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await expectAxeClean();
  });

  it('supports RTL, mobile widths, disabled semantics and accessibility CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const details = createDetails('Account');
    details.disabled = true;
    await details.updateComplete;

    const trigger = details.shadowRoot?.querySelector<HTMLElement>('summary');
    expect(details.matches(':dir(rtl)')).toBe(true);
    expect(details.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(details.getAttribute('aria-disabled')).toBe('true');
    expect(trigger?.tabIndex).toBe(-1);

    const styles = detailsStyles.cssText;
    expect(styles).toContain('border-inline-end');
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
  });
});
