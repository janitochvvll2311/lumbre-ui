import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './timezone-list.js';
import type { LmScrollbar } from '../scrollbar/scrollbar.js';
import type { LmTimeZoneList } from './timezone-list.js';
import { timezoneListStyles } from './timezone-list.styles.js';

function createList(
  options: { value?: string; zones?: string[]; label?: string } = {},
): LmTimeZoneList {
  const main = document.createElement('main');
  const list = document.createElement('lm-timezone-list') as LmTimeZoneList;
  list.locale = 'en-US';
  list.offsetAt = '2026-07-15T12:00:00Z';
  list.zones = options.zones ?? [];
  list.label = options.label ?? 'Time zone';
  if (options.value !== undefined) list.value = options.value;
  main.append(list);
  document.body.append(main);
  return list;
}

function parts(list: LmTimeZoneList): {
  scrollbar: LmScrollbar;
  viewport: HTMLElement;
  selected: HTMLElement | null;
  options: HTMLElement[];
} {
  const scrollbar = list.shadowRoot?.querySelector<LmScrollbar>('lm-scrollbar');
  const viewport = scrollbar?.shadowRoot?.querySelector<HTMLElement>('[part="viewport"]');
  if (!scrollbar || !viewport) throw new Error('Missing timezone list viewport');
  return {
    scrollbar,
    viewport,
    selected:
      list.shadowRoot?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ?? null,
    options: Array.from(list.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]') ?? []),
  };
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-timezone-list in the browser', () => {
  it('shows the selected zone on the first render without interaction', async () => {
    const list = createList({ value: 'Europe/Madrid', label: 'Time zone' });
    await list.updateComplete;
    const { scrollbar, viewport, selected } = parts(list);
    await scrollbar.updateComplete;
    await list.updateComplete;
    await nextFrame();

    expect(selected).not.toBeNull();
    expect(viewport.scrollTop).toBeGreaterThan(0);

    const viewportRect = viewport.getBoundingClientRect();
    const selectedRect = selected?.getBoundingClientRect();
    expect(selectedRect?.top).toBeGreaterThanOrEqual(viewportRect.top - 1);
    expect(selectedRect?.bottom).toBeLessThanOrEqual(viewportRect.bottom + 1);
  });

  it('shows the first zones when there is no selected value', async () => {
    const list = createList({ label: 'Time zone' });
    await list.updateComplete;
    const { scrollbar, viewport, options } = parts(list);
    await scrollbar.updateComplete;
    await list.updateComplete;
    await nextFrame();

    expect(options.length).toBeGreaterThan(0);
    expect(viewport.scrollTop).toBe(0);

    const first = options[0];
    const viewportRect = viewport.getBoundingClientRect();
    const firstRect = first?.getBoundingClientRect();
    expect(firstRect?.top).toBeGreaterThanOrEqual(viewportRect.top - 1);
    expect(firstRect?.bottom).toBeLessThanOrEqual(viewportRect.bottom + 1);
  });

  it('has no axe violations', async () => {
    const list = createList({ value: 'Europe/Madrid', label: 'Time zone' });
    // Theme changes animate the option background. Disable the transition so
    // axe never samples the intermediate color pair.
    list.style.setProperty('--lm-duration-fast', '0ms');
    await list.updateComplete;
    await nextFrame();

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await list.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 200));
      await expectAxeClean();
    }
  });

  it('updates localized labels/empty state and supports RTL, mobile widths and CSS', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const list = createList({
      value: 'Europe/Madrid',
      zones: ['Europe/Madrid', 'America/New_York'],
    });
    list.locale = '';
    list.label = '';
    await list.updateComplete;
    const { scrollbar, viewport } = parts(list);
    await scrollbar.updateComplete;
    await list.updateComplete;
    await nextFrame();

    expect(list.matches(':dir(rtl)')).toBe(true);
    expect(list.shadowRoot?.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Zona horaria',
    );
    expect(list.shadowRoot?.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe(
      'Zona horaria',
    );
    expect(list.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    expect(viewport.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);
    const options = Array.from(
      list.shadowRoot?.querySelectorAll<HTMLElement>('[role="option"]') ?? [],
    );
    expect(options.length).toBeGreaterThan(0);
    expect(
      options.find((option) => option.getAttribute('aria-selected') === 'true')?.textContent,
    ).toContain('Madrid');
    await expectAxeClean();

    list.zones = ['Not/AZone'];
    await list.updateComplete;
    await nextFrame();
    expect(list.shadowRoot?.querySelector('[part="empty"]')?.textContent).toContain(
      'Sin zonas horarias',
    );

    await configureLumbreLocalization({ locale: 'en' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await list.updateComplete;
    expect(list.shadowRoot?.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Time zone',
    );
    expect(list.shadowRoot?.querySelector('[part="empty"]')?.textContent).toContain(
      'No time zones',
    );

    const styles = timezoneListStyles.cssText;
    expect(styles).toContain('prefers-reduced-motion: no-preference');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('ButtonText');
    expect(styles).toContain('Highlight');
    expect(styles).not.toContain('animation:');
    await configureLumbreLocalization({ locale: 'en' });
  });
});
