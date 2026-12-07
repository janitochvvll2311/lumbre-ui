import { afterEach, describe, expect, it } from 'vitest';
import './card.js';
import type { LmCard } from './card.js';

function createCard(): LmCard {
  const card = document.createElement('lm-card') as LmCard;
  document.body.append(card);
  return card;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-card', () => {
  it('renders the base and every slot', async () => {
    const card = createCard();
    card.innerHTML = `
      <img slot="media" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
      <h2 slot="header">Account</h2>
      <p>Body</p>
      <button slot="footer">Open</button>
    `;
    await card.updateComplete;

    const root = card.shadowRoot;
    expect(root?.querySelector('[part="base"]')).not.toBeNull();
    for (const name of ['media', 'header', 'footer']) {
      expect(root?.querySelector(`slot[name="${name}"]`)).not.toBeNull();
    }
    expect(root?.querySelector('slot:not([name])')).not.toBeNull();
  });

  it('defaults to the default variant and reflects changes', async () => {
    const card = createCard();
    await card.updateComplete;
    expect(card.variant).toBe('default');

    card.variant = 'elevated';
    await card.updateComplete;
    expect(card.getAttribute('variant')).toBe('elevated');
  });
});
