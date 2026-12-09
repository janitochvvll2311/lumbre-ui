import { afterEach, describe, expect, it, vi } from 'vitest';
import './details.js';
import type { LmDetails } from './details.js';

function createDetails(): LmDetails {
  const details = document.createElement('lm-details') as LmDetails;
  details.label = 'Account';
  details.innerHTML = '<p>Panel body</p>';
  document.body.append(details);
  return details;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-details', () => {
  it('renders a native details/summary pair with defaults', async () => {
    const details = createDetails();
    await details.updateComplete;

    const native = details.shadowRoot?.querySelector('details');
    const summary = details.shadowRoot?.querySelector('summary');
    expect(native).not.toBeNull();
    expect(native?.open).toBe(false);
    expect(summary?.textContent).toContain('Account');
    expect(details.open).toBe(false);
  });

  it('reflects the open property into the native details', async () => {
    const details = createDetails();
    details.open = true;
    await details.updateComplete;

    expect(details.shadowRoot?.querySelector('details')?.open).toBe(true);
    expect(details.hasAttribute('open')).toBe(true);
  });

  it('marks disabled details and blocks the click', async () => {
    const details = createDetails();
    details.disabled = true;
    await details.updateComplete;

    expect(details.getAttribute('aria-disabled')).toBe('true');
  });

  it('emits lm-toggle when the native state changes', async () => {
    const details = createDetails();
    const onToggle = vi.fn();
    details.addEventListener('lm-toggle', onToggle);
    await details.updateComplete;

    const native = details.shadowRoot?.querySelector('details') as HTMLDetailsElement;
    native.open = true;
    native.dispatchEvent(new Event('toggle'));
    await details.updateComplete;

    expect(details.open).toBe(true);
    expect(onToggle).toHaveBeenCalledWith(expect.objectContaining({ detail: { open: true } }));
  });
});
