import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './alert.js';
import type { LmAlert } from './alert.js';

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
});
