import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './card.js';
import type { LmCard } from './card.js';
import { cardStyles } from './card.styles.js';

function createCard(variant: LmCard['variant'] = 'default'): LmCard {
  const main = document.createElement('main');
  const card = document.createElement('lm-card') as LmCard;
  card.variant = variant;
  card.innerHTML = `
    <h2 slot="header">Account</h2>
    <p>Signed in as Ada.</p>
    <span slot="footer">Active</span>
  `;
  main.append(card);
  document.body.append(main);
  return card;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-card in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const card = createCard();
    await card.updateComplete;
    await card.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await card.updateComplete;
      await expectAxeClean();
    }
  });

  it('shows the header and footer only when slotted', async () => {
    const card = createCard();
    await card.updateComplete;
    await card.updateComplete;

    const header = card.shadowRoot?.querySelector<HTMLElement>('[part="header"]');
    const footer = card.shadowRoot?.querySelector<HTMLElement>('[part="footer"]');
    expect(header && getComputedStyle(header).display).toBe('block');
    expect(footer && getComputedStyle(footer).display).toBe('block');

    card.innerHTML = '<p>Only body</p>';
    await card.updateComplete;
    await card.updateComplete;
    expect(header && getComputedStyle(header).display).toBe('none');
    expect(footer && getComputedStyle(footer).display).toBe('none');
  });

  it('keeps the media and body edge-to-edge', async () => {
    const card = createCard('elevated');
    const image = document.createElement('img');
    image.slot = 'media';
    image.alt = '';
    image.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
    card.prepend(image);
    await card.updateComplete;
    await card.updateComplete;

    const media = card.shadowRoot?.querySelector<HTMLElement>('[part="media"]');
    const base = card.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    expect(media && getComputedStyle(media).display).toBe('block');
    expect(base && getComputedStyle(base).boxShadow).not.toBe('none');
  });

  it('supports RTL, variants, forced colors and mobile widths', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const card = createCard('filled');
    await card.updateComplete;
    await card.updateComplete;

    expect(card.matches(':dir(rtl)')).toBe(true);
    expect(card.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const base = card.shadowRoot?.querySelector('.base') as HTMLElement;
    expect(getComputedStyle(base).boxShadow).toBe('none');
    card.variant = 'elevated';
    await card.updateComplete;
    expect(getComputedStyle(base).boxShadow).not.toBe('none');

    const styles = cardStyles.cssText;
    expect(styles).toContain('padding-inline');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
  });
});
