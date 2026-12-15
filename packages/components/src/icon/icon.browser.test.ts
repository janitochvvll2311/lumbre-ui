import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import './icon.js';
import { iconStyles } from './icon.styles.js';
import type { LmIcon } from './icon.js';

function createIcon(name: string, label = ''): LmIcon {
  const main = document.createElement('main');
  const icon = document.createElement('lm-icon') as LmIcon;
  icon.name = name;
  icon.label = label;
  main.append(icon);
  document.body.append(main);
  return icon;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  document.documentElement.style.removeProperty('color');
});

describe('lm-icon in the browser', () => {
  it('renders the Lumbre contract at the expected size', async () => {
    const icon = createIcon('search', 'Search');
    await icon.updateComplete;

    const svg = icon.shadowRoot?.querySelector('svg');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg?.getAttribute('stroke-width')).toBe('1.5');
    expect(getComputedStyle(icon).inlineSize).toBe('20px');
    expect(getComputedStyle(icon).blockSize).toBe('20px');
  });

  it('has no axe violations with a visible label and as a decorative icon', async () => {
    const labeled = createIcon('check', 'Saved');
    await labeled.updateComplete;
    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await expectAxeClean();
    }
    expect(labeled.shadowRoot?.querySelector('.base')?.getAttribute('role')).toBe('img');
    document.body.replaceChildren();

    const decorative = createIcon('chevron-down');
    await decorative.updateComplete;
    await expectAxeClean();
    expect(decorative.shadowRoot?.querySelector('.base')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('supports size, flip, color inheritance and RTL contexts', async () => {
    const icon = createIcon('chevron-right');
    await icon.updateComplete;
    const base = icon.shadowRoot?.querySelector<HTMLElement>('.base');

    for (const [size, expected] of [
      ['sm', 16],
      ['md', 20],
      ['lg', 24],
    ] as const) {
      icon.size = size;
      await icon.updateComplete;
      expect(getComputedStyle(icon).inlineSize).toBe(`${expected}px`);
      expect(getComputedStyle(icon).blockSize).toBe(`${expected}px`);
    }

    icon.flip = true;
    await icon.updateComplete;
    expect(getComputedStyle(base as HTMLElement).transform).toBe('matrix(-1, 0, 0, 1, 0, 0)');

    document.documentElement.dir = 'rtl';
    document.documentElement.style.color = 'rgb(180, 35, 51)';
    await icon.updateComplete;
    expect(getComputedStyle(icon).color).toBe('rgb(180, 35, 51)');

    expect(iconStyles.cssText).toContain('forced-colors: active');
    expect(iconStyles.cssText).toContain('CanvasText');
    expect(iconStyles.cssText).not.toContain('animation');
    expect(iconStyles.cssText).not.toContain('transition');
  });
});
