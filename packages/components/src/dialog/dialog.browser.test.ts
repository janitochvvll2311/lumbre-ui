import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { modalStyles } from '@lumbre-ui/core/modal';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './dialog.js';
import type { LmDialog } from './dialog.js';
import { dialogStyles } from './dialog.styles.js';

function createDialog(layout: 'dialog' | 'task' | 'fullscreen' = 'dialog'): {
  dialog: LmDialog;
  trigger: HTMLButtonElement;
} {
  const main = document.createElement('main');
  const trigger = document.createElement('button');
  trigger.textContent = 'Open';
  const dialog = document.createElement('lm-dialog') as LmDialog;
  dialog.label = 'Confirm';
  dialog.layout = layout;
  dialog.innerHTML = '<p>Body content</p><button slot="footer" class="confirm">Confirm</button>';
  main.append(trigger, dialog);
  document.body.append(main);
  return { dialog, trigger };
}

function deepActive(): Element | null {
  let active: Element | null = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

async function finishAnimations(element: Element): Promise<void> {
  await Promise.all(
    element.getAnimations().map((animation) => animation.finished.catch(() => undefined)),
  );
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-dialog in the browser', () => {
  it('keeps a closed dialog out of the layout', async () => {
    const { dialog } = createDialog();
    await dialog.updateComplete;

    const native = dialog.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    expect(getComputedStyle(native).display).toBe('none');
    expect(native.getBoundingClientRect().height).toBe(0);

    dialog.show();
    await dialog.updateComplete;
    expect(getComputedStyle(native).display).toBe('flex');

    dialog.hide();
    await dialog.updateComplete;
    expect(getComputedStyle(native).display).toBe('none');
  });

  it('traps focus, closes on Escape and restores the trigger', async () => {
    const { dialog, trigger } = createDialog();
    await dialog.updateComplete;

    trigger.focus();
    dialog.show();
    await dialog.updateComplete;

    const native = dialog.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    expect(native.open).toBe(true);
    expect(document.body.style.overflow).toBe('hidden');

    for (let index = 0; index < 4; index += 1) {
      await userEvent.keyboard('{Tab}');
    }
    const active = deepActive();
    const close = dialog.shadowRoot?.querySelector('[part="close"]');
    const confirm = dialog.querySelector('.confirm');
    expect(active).not.toBeNull();
    expect([close, confirm, native]).toContain(active);

    await userEvent.keyboard('{Escape}');
    await dialog.updateComplete;

    expect(dialog.open).toBe(false);
    expect(native.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe('');
    expect(dialog.dataset.layout).toBe('dialog');
  });

  it('closes when the backdrop is clicked', async () => {
    const { dialog } = createDialog();
    await dialog.updateComplete;

    dialog.show();
    await dialog.updateComplete;

    const native = dialog.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    native.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    await new Promise((resolve) => setTimeout(resolve, 30));
    await dialog.updateComplete;

    expect(dialog.open).toBe(false);
  });

  it('honors a prevented lm-before-close', async () => {
    const { dialog } = createDialog();
    const prevent = (event: Event) => event.preventDefault();
    dialog.addEventListener('lm-before-close', prevent);
    await dialog.updateComplete;

    dialog.show();
    await dialog.updateComplete;
    await userEvent.keyboard('{Escape}');
    await dialog.updateComplete;

    expect(dialog.open).toBe(true);
    dialog.removeEventListener('lm-before-close', prevent);
    await userEvent.keyboard('{Escape}');
    await dialog.updateComplete;
    expect(dialog.open).toBe(false);
  });

  it('resolves task to fullscreen in mobile mode', async () => {
    setViewport('mobile');
    const { dialog } = createDialog('task');
    await dialog.updateComplete;

    dialog.show();
    await dialog.updateComplete;

    expect(dialog.resolvedLayout).toBe('fullscreen');
    expect(dialog.dataset.layout).toBe('fullscreen');
    await userEvent.keyboard('{Escape}');
  });

  it('scrolls a long body and keeps the footer visible', async () => {
    const { dialog } = createDialog();
    dialog.innerHTML = `${'<p>Long content</p>'.repeat(120)}<button slot="footer" class="confirm">Confirm</button>`;
    await dialog.updateComplete;

    dialog.show();
    await dialog.updateComplete;

    const native = dialog.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    const body = dialog.shadowRoot?.querySelector('[part="body"]') as HTMLElement;
    const footer = dialog.shadowRoot?.querySelector('[part="footer"]') as HTMLElement;
    const dialogRect = native.getBoundingClientRect();
    const footerRect = footer.getBoundingClientRect();

    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    expect(body.clientHeight).toBeGreaterThan(0);
    expect(footerRect.bottom).toBeLessThanOrEqual(dialogRect.bottom + 1);
    expect(footerRect.top).toBeGreaterThanOrEqual(dialogRect.top);
    await userEvent.keyboard('{Escape}');
  });

  it('has no axe violations while open', async () => {
    const { dialog } = createDialog();
    await dialog.updateComplete;

    dialog.show();
    await dialog.updateComplete;

    const native = dialog.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    await finishAnimations(native);
    await expectAxeClean();
  });

  it('updates the localized close label and supports RTL, mobile fullscreen and accessibility CSS', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const { dialog } = createDialog('task');
    await dialog.updateComplete;
    dialog.show();
    await dialog.updateComplete;

    expect(dialog.resolvedLayout).toBe('fullscreen');
    expect(dialog.shadowRoot?.querySelector('[part="close"]')?.getAttribute('aria-label')).toBe(
      'Close',
    );
    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await dialog.updateComplete;
    expect(dialog.shadowRoot?.querySelector('[part="close"]')?.getAttribute('aria-label')).toBe(
      'Cerrar',
    );
    expect(dialog.matches(':dir(rtl)')).toBe(true);
    const native = dialog.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    const rect = native.getBoundingClientRect();
    expect(rect.left).toBeGreaterThanOrEqual(-1);
    expect(rect.right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = `${modalStyles.cssText}\n${dialogStyles.cssText}`;
    expect(styles).toContain('padding: 0 var(--lm-modal-padding)');
    expect(styles).toContain('prefers-reduced-motion: no-preference');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).toContain("data-layout='fullscreen'");
    await finishAnimations(native);
    await expectAxeClean();
    await userEvent.keyboard('{Escape}');
    await dialog.updateComplete;
    await configureLumbreLocalization({ locale: 'en' });
  });
});
