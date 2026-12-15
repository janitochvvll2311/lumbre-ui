import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './alert.js';
import type { LmAlert } from './alert.js';
import { alertStyles } from './alert.styles.js';

function createAlert(): LmAlert {
  const main = document.createElement('main');
  const alert = document.createElement('lm-alert') as LmAlert;
  alert.heading = 'Saved';
  alert.textContent = 'Your changes are live.';
  main.append(alert);
  document.body.append(main);
  return alert;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-alert in the browser', () => {
  it('has no axe violations in light, dark and danger states', async () => {
    const alert = createAlert();
    alert.dismissible = true;
    await alert.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await alert.updateComplete;
      await expectAxeClean();
    }

    alert.tone = 'danger';
    await alert.updateComplete;
    await expectAxeClean();
  });

  it('dismisses from the keyboard and emits lm-close', async () => {
    const alert = createAlert();
    alert.dismissible = true;
    await alert.updateComplete;
    let closed = 0;
    alert.addEventListener('lm-close', () => {
      closed += 1;
    });

    const close = alert.shadowRoot?.querySelector<HTMLButtonElement>('[part~="close"]');
    close?.focus();
    await userEvent.keyboard('{Enter}');
    await alert.updateComplete;

    expect(alert.open).toBe(false);
    expect(getComputedStyle(alert).display).toBe('none');
    expect(closed).toBe(1);
  });

  it('supports RTL, localized dismissal, forced colors and mobile widths', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const alert = createAlert();
    alert.tone = 'warning';
    alert.dismissible = true;
    await alert.updateComplete;

    const base = alert.shadowRoot?.querySelector('.base') as HTMLElement;
    const close = alert.shadowRoot?.querySelector<HTMLButtonElement>('.close');
    expect(base.getAttribute('role')).toBe('alert');
    expect(close?.getAttribute('aria-label')).toBe('Descartar');
    expect(alert.matches(':dir(rtl)')).toBe(true);
    expect(getComputedStyle(base).borderRightWidth).toBe('3px');
    expect(getComputedStyle(base).borderLeftWidth).toBe('1px');
    expect(alert.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = alertStyles.cssText;
    expect(styles).toContain('border-inline-start');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
