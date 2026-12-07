import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './toast.js';
import type { LmToast } from './toast.js';

function createRegion(): LmToast {
  const region = document.createElement('lm-toast') as LmToast;
  document.body.append(region);
  return region;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-toast in the browser', () => {
  it('announces a toast and exposes the region label', async () => {
    const region = createRegion();
    await region.updateComplete;

    const item = region.show({ message: 'Saved', tone: 'success', duration: 0 });
    await item.updateComplete;
    await region.updateComplete;

    expect(region.shadowRoot?.querySelector('[part="region"]')?.getAttribute('role')).toBe(
      'region',
    );
    expect(region.shadowRoot?.querySelector('[part="region"]')?.getAttribute('aria-label')).toBe(
      'Notifications',
    );
    expect(item.shadowRoot?.querySelector('[part="base"]')?.getAttribute('role')).toBe('status');
    expect(item.shadowRoot?.querySelector('[part="base"]')?.getAttribute('aria-atomic')).toBe(
      'true',
    );
  });

  it('uses alert for danger', async () => {
    const region = createRegion();
    const item = region.show({ message: 'Failed', tone: 'danger', duration: 0 });
    await item.updateComplete;

    expect(item.shadowRoot?.querySelector('[part="base"]')?.getAttribute('role')).toBe('alert');
  });

  it('auto-dismisses and pauses while hovered', async () => {
    const region = createRegion();
    const item = region.show({ message: 'Saved', duration: 150 });
    await item.updateComplete;

    item.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(region.toasts).toHaveLength(1);

    item.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(region.toasts).toHaveLength(0);
  });

  it('runs an action and removes the toast', async () => {
    const region = createRegion();
    let restored = false;
    const item = region.show({
      message: 'Archived',
      duration: 0,
      action: { label: 'Undo', onSelect: () => (restored = true) },
    });
    await item.updateComplete;

    await userEvent.click(item.shadowRoot?.querySelector('[part="action"]') as HTMLElement);

    expect(restored).toBe(true);
    expect(region.toasts).toHaveLength(0);
  });

  it('has no axe violations while visible', async () => {
    const region = createRegion();
    region.show({ message: 'Saved', tone: 'success', duration: 0 });
    await region.updateComplete;

    await expectAxeClean();
  });
});
