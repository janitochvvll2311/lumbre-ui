import { afterEach, describe, expect, it } from 'vitest';
import './empty-state.js';
import type { LmEmptyState } from './empty-state.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-empty-state', () => {
  it('renders heading, description and slotted actions', async () => {
    const element = document.createElement('lm-empty-state') as LmEmptyState;
    element.heading = 'No results';
    element.description = 'Try another search.';
    element.innerHTML = '<button slot="actions">Clear</button>';
    document.body.append(element);
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('[part~="heading"]')?.textContent).toContain(
      'No results',
    );
    expect(element.shadowRoot?.querySelector('[part~="description"]')?.textContent).toContain(
      'Try another search.',
    );
    expect(element.querySelector('[slot="actions"]')).not.toBeNull();
  });

  it('supports compact mode', async () => {
    const element = document.createElement('lm-empty-state') as LmEmptyState;
    element.compact = true;
    document.body.append(element);
    await element.updateComplete;
    expect(element.hasAttribute('compact')).toBe(true);
  });
});
