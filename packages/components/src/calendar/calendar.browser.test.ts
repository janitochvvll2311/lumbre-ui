import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './calendar.js';
import type { LmCalendar } from './calendar.js';

function createCalendar(): LmCalendar {
  const main = document.createElement('main');
  const calendar = document.createElement('lm-calendar') as LmCalendar;
  calendar.locale = 'en-US';
  calendar.label = 'Availability';
  calendar.value = '2026-12-09';
  main.append(calendar);
  document.body.append(main);
  return calendar;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-calendar in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const calendar = createCalendar();
    await calendar.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await calendar.updateComplete;
      await expectAxeClean();
    }
  });

  it('selects a date with the keyboard', async () => {
    const calendar = createCalendar();
    await calendar.updateComplete;

    calendar.focus();
    await calendar.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    await userEvent.keyboard('{ArrowRight}{Enter}');
    await calendar.updateComplete;

    expect(calendar.value).toBe('2026-12-10');
  });

  it('keeps disabled days out of the selected state', async () => {
    const calendar = createCalendar();
    calendar.min = '2026-12-10';
    await calendar.updateComplete;

    const disabled = calendar.shadowRoot?.querySelector<HTMLButtonElement>(
      '[data-date="2026-12-09"]',
    );
    expect(disabled?.getAttribute('aria-disabled')).toBe('true');

    disabled?.click();
    await calendar.updateComplete;

    expect(calendar.value).toBe('2026-12-09');
  });

  it('fits its smallest supported width without horizontal overflow', async () => {
    const calendar = createCalendar();
    calendar.style.inlineSize = '17rem';
    await calendar.updateComplete;

    const base = calendar.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    expect(base?.scrollWidth).toBeLessThanOrEqual(base?.clientWidth ?? 0);
  });
});
