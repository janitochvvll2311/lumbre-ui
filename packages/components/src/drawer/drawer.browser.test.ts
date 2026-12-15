import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import { modalStyles } from '@lumbre-ui/core/modal';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './drawer.js';
import type { LmDrawer } from './drawer.js';
import { drawerStyles } from './drawer.styles.js';

async function finishAnimations(element: Element): Promise<void> {
  await Promise.all(
    element.getAnimations().map((animation) => animation.finished.catch(() => undefined)),
  );
}

function createDrawer(): { drawer: LmDrawer; trigger: HTMLButtonElement } {
  const main = document.createElement('main');
  const trigger = document.createElement('button');
  trigger.textContent = 'Open';
  const drawer = document.createElement('lm-drawer') as LmDrawer;
  drawer.label = 'Filters';
  drawer.placement = 'end';
  drawer.innerHTML = '<p>Body content</p><button slot="footer">Apply</button>';
  main.append(trigger, drawer);
  document.body.append(main);
  return { drawer, trigger };
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-drawer in the browser', () => {
  it('keeps a closed drawer out of the layout', async () => {
    const { drawer } = createDrawer();
    await drawer.updateComplete;

    const native = drawer.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    expect(getComputedStyle(native).display).toBe('none');
    expect(native.getBoundingClientRect().height).toBe(0);

    drawer.show();
    await drawer.updateComplete;
    expect(getComputedStyle(native).display).toBe('flex');

    drawer.hide();
    await drawer.updateComplete;
    expect(getComputedStyle(native).display).toBe('none');
  });

  it('opens from the edge, locks scroll and restores focus on Escape', async () => {
    const { drawer, trigger } = createDrawer();
    await drawer.updateComplete;

    trigger.focus();
    drawer.show();
    await drawer.updateComplete;

    const native = drawer.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    expect(native.open).toBe(true);
    expect(drawer.dataset.placement).toBe('end');
    expect(document.body.style.overflow).toBe('hidden');

    await userEvent.keyboard('{Escape}');
    await drawer.updateComplete;

    expect(drawer.open).toBe(false);
    expect(native.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe('');
  });

  it('honors placement and size attributes', async () => {
    const { drawer } = createDrawer();
    drawer.placement = 'bottom';
    drawer.size = 'lg';
    await drawer.updateComplete;

    drawer.show();
    await drawer.updateComplete;

    expect(drawer.hasAttribute('placement')).toBe(true);
    expect(drawer.getAttribute('placement')).toBe('bottom');
    expect(drawer.getAttribute('size')).toBe('lg');
    await userEvent.keyboard('{Escape}');
  });

  it('grows a bottom drawer with content up to the max height', async () => {
    const { drawer } = createDrawer();
    drawer.placement = 'bottom';
    drawer.innerHTML = '<p>Short content</p>';
    await drawer.updateComplete;

    drawer.show();
    await drawer.updateComplete;

    const native = drawer.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    const maxBlock = window.innerHeight * 0.85;
    const short = native.getBoundingClientRect().height;
    expect(short).toBeGreaterThan(0);
    expect(short).toBeLessThan(maxBlock);

    drawer.innerHTML = `${'<p>Long content</p>'.repeat(120)}`;
    await drawer.updateComplete;
    const long = native.getBoundingClientRect().height;
    expect(long).toBeGreaterThan(short);
    expect(long).toBeLessThanOrEqual(maxBlock + 1);
    await userEvent.keyboard('{Escape}');
  });

  it('has no axe violations while open', async () => {
    const { drawer } = createDrawer();
    await drawer.updateComplete;

    drawer.show();
    await drawer.updateComplete;

    const native = drawer.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    await finishAnimations(native);
    await expectAxeClean();
  });

  it('scrolls a long body and keeps the footer visible', async () => {
    const { drawer } = createDrawer();
    drawer.innerHTML = `${'<p>Long content</p>'.repeat(120)}<button slot="footer">Apply</button>`;
    await drawer.updateComplete;

    drawer.show();
    await drawer.updateComplete;

    const native = drawer.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    const body = drawer.shadowRoot?.querySelector('[part="body"]') as HTMLElement;
    const footer = drawer.shadowRoot?.querySelector('[part="footer"]') as HTMLElement;
    const dialogRect = native.getBoundingClientRect();
    const footerRect = footer.getBoundingClientRect();

    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    expect(body.clientHeight).toBeGreaterThan(0);
    expect(footerRect.bottom).toBeLessThanOrEqual(dialogRect.bottom + 1);
    await userEvent.keyboard('{Escape}');
  });

  it('updates the localized close label and supports RTL, mobile and reduced-motion/forced-colors CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const { drawer } = createDrawer();
    await drawer.updateComplete;
    drawer.show();
    await drawer.updateComplete;

    expect(drawer.shadowRoot?.querySelector('[part="close"]')?.getAttribute('aria-label')).toBe(
      'Close',
    );
    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await drawer.updateComplete;
    expect(drawer.shadowRoot?.querySelector('[part="close"]')?.getAttribute('aria-label')).toBe(
      'Cerrar',
    );
    expect(drawer.matches(':dir(rtl)')).toBe(true);
    const native = drawer.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    await finishAnimations(native);
    const rect = native.getBoundingClientRect();
    expect(rect.left).toBeGreaterThanOrEqual(-1);
    expect(rect.right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = `${modalStyles.cssText}\n${drawerStyles.cssText}`;
    expect(styles).toContain('inset-inline-end');
    expect(styles).toContain('border-inline-end');
    expect(styles).toContain('prefers-reduced-motion: no-preference');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
    await userEvent.keyboard('{Escape}');
    await drawer.updateComplete;
    await configureLumbreLocalization({ locale: 'en' });
  });
});
