import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './time-list.js';
import type { LmTimeList } from './time-list.js';
import { timeListStyles } from './time-list.styles.js';

function createList(): LmTimeList {
  const main = document.createElement('main');
  const list = document.createElement('lm-time-list') as LmTimeList;
  list.label = 'Start time';
  list.locale = 'en-US';
  list.value = '09:30';
  main.append(list);
  document.body.append(main);
  return list;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-time-list in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const list = createList();
    await list.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await list.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 150));
      await expectAxeClean();
    }
  });

  it('navigates slots with the keyboard and emits lm-change', async () => {
    const list = createList();
    await list.updateComplete;
    const changes: string[] = [];
    list.addEventListener('lm-change', (event) => {
      changes.push((event as CustomEvent<{ value: string }>).detail.value);
    });

    list.focus();
    await userEvent.keyboard('{ArrowDown}');
    await list.updateComplete;

    expect(list.value).toBe('09:45');
    expect(changes).toEqual(['09:45']);
    expect(list.shadowRoot?.querySelector('[aria-selected="true"]')?.textContent).toContain('9:45');
  });

  it('updates localized labels and supports RTL, mobile widths, bounds and CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const list = createList();
    list.locale = '';
    list.label = '';
    await list.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await list.updateComplete;

    expect(list.matches(':dir(rtl)')).toBe(true);
    expect(list.shadowRoot?.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Hora',
    );
    expect(list.shadowRoot?.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe(
      'Hora',
    );
    expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    list.min = '09:00';
    list.max = '10:00';
    list.step = 30;
    await list.updateComplete;
    const options = Array.from(
      list.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]') ?? [],
    );
    expect(options.length).toBeGreaterThan(0);
    expect(options[0]?.getAttribute('data-value')).toBe('09:00');
    expect(options.at(-1)?.getAttribute('data-value')).toBe('10:00');
    expect(
      list.shadowRoot?.querySelector('[aria-selected="true"]')?.getAttribute('data-value'),
    ).toBe('09:30');

    await configureLumbreLocalization({ locale: 'en' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await list.updateComplete;
    expect(list.shadowRoot?.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Time',
    );

    const styles = timeListStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: no-preference');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Highlight');
    expect(styles).not.toContain('animation:');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
