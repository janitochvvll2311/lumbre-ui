import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import './icon.js';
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
});

describe('lm-icon in the browser', () => {
  it('renders the Lucide contract at the expected size', async () => {
    const icon = createIcon('search', 'Search');
    await icon.updateComplete;

    const svg = icon.shadowRoot?.querySelector('svg');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg?.getAttribute('stroke-width')).toBe('1.5');
    expect(getComputedStyle(icon).inlineSize).toBe('20px');
    expect(getComputedStyle(icon).blockSize).toBe('20px');
  });

  it('has no axe violations with a visible label', async () => {
    const icon = createIcon('check', 'Saved');
    await icon.updateComplete;

    await expectAxeClean();
  });
});
