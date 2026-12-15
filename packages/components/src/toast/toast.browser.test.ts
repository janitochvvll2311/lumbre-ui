import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './toast.js';
import type { LmToast } from './toast.js';
import { toastRegionStyles } from './toast-region.styles.js';
import { toastStyles } from './toast.styles.js';

function createRegion(): LmToast {
  const region = document.createElement('lm-toast') as LmToast;
  document.body.append(region);
  return region;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  resetViewport();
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

  it('renders arbitrary content from the options', async () => {
    const region = createRegion();
    const strong = document.createElement('strong');
    strong.textContent = 'Deploy finished';
    const link = document.createElement('a');
    link.href = '#logs';
    link.textContent = 'View logs';
    const item = region.show({ content: [strong, ' · ', link], duration: 0 });
    await item.updateComplete;

    expect(item.querySelector('strong')?.textContent).toBe('Deploy finished');
    expect(item.querySelector('a')?.textContent).toBe('View logs');

    const probe = document.createElement('span');
    probe.style.color = 'var(--lm-color-accent-text)';
    document.body.append(probe);
    expect(getComputedStyle(link).color).toBe(getComputedStyle(probe).color);
    expect(getComputedStyle(link).textDecorationLine).toContain('underline');

    region.style.setProperty('--lm-toast-link-color', 'rgb(1, 2, 3)');
    expect(getComputedStyle(link).color).toBe('rgb(1, 2, 3)');

    await expectAxeClean();
  });

  it('activates close and action from the keyboard', async () => {
    const region = createRegion();
    let restored = false;

    const first = region.show({
      message: 'Archived',
      duration: 0,
      action: { label: 'Undo', onSelect: () => (restored = true) },
    });
    await first.updateComplete;

    const undo = first.shadowRoot?.querySelector<HTMLButtonElement>('[part="action"]');
    undo?.focus();
    await userEvent.keyboard('{Space}');
    expect(restored).toBe(true);
    expect(region.toasts).toHaveLength(0);

    const second = region.show({ message: 'Saved', duration: 0 });
    await second.updateComplete;
    const close = second.shadowRoot?.querySelector<HTMLButtonElement>('[part="close"]');
    close?.focus();
    await userEvent.keyboard('{Enter}');
    expect(region.toasts).toHaveLength(0);
  });

  it('gives close and action a 44px touch target', async () => {
    const region = createRegion();
    const item = region.show({
      message: 'Archived',
      duration: 0,
      action: { label: 'Undo', onSelect: () => undefined },
    });
    await item.updateComplete;

    for (const part of ['action', 'close']) {
      const rect = item.shadowRoot?.querySelector(`[part="${part}"]`)?.getBoundingClientRect();
      expect(rect?.width).toBeGreaterThanOrEqual(44);
      expect(rect?.height).toBeGreaterThanOrEqual(44);
    }
  });

  it('has no axe violations while visible', async () => {
    const region = createRegion();
    region.show({ message: 'Saved', tone: 'success', duration: 0 });
    await region.updateComplete;

    await expectAxeClean();
  });

  it('updates localized region/close labels and supports RTL, mobile and forced-colors/reduced-motion CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const region = createRegion();
    await region.updateComplete;
    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await region.updateComplete;

    expect(region.shadowRoot?.querySelector('[part="region"]')?.getAttribute('aria-label')).toBe(
      'Notificaciones',
    );
    const item = region.show({ message: 'Guardado', duration: 0 });
    await item.updateComplete;
    expect(item.shadowRoot?.querySelector('[part="close"]')?.getAttribute('aria-label')).toBe(
      'Cerrar',
    );
    expect(region.matches(':dir(rtl)')).toBe(true);
    expect(region.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = `${toastRegionStyles.cssText}\n${toastStyles.cssText}`;
    expect(styles).toContain('inset-inline-start');
    expect(styles).toContain('border-inline-start');
    expect(styles).toContain('prefers-reduced-motion: no-preference');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('LinkText');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
