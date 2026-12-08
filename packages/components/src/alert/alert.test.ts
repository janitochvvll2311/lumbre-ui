import { afterEach, describe, expect, it, vi } from 'vitest';
import './alert.js';
import type { LmAlert } from './alert.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-alert', () => {
  it('renders content and uses status semantics for neutral tones', async () => {
    const alert = document.createElement('lm-alert') as LmAlert;
    alert.heading = 'Heads up';
    alert.innerHTML = '<p>Body</p>';
    document.body.append(alert);
    await alert.updateComplete;

    expect(alert.shadowRoot?.querySelector('[part~="heading"]')?.textContent).toContain('Heads up');
    expect(alert.shadowRoot?.querySelector('[part~="base"]')?.getAttribute('role')).toBe('status');
  });

  it('uses alert semantics for danger', async () => {
    const alert = document.createElement('lm-alert') as LmAlert;
    alert.tone = 'danger';
    document.body.append(alert);
    await alert.updateComplete;

    expect(alert.shadowRoot?.querySelector('[part~="base"]')?.getAttribute('role')).toBe('alert');
  });

  it('dismisses and emits lm-close', async () => {
    const alert = document.createElement('lm-alert') as LmAlert;
    alert.dismissible = true;
    document.body.append(alert);
    await alert.updateComplete;
    const onClose = vi.fn();
    alert.addEventListener('lm-close', onClose);

    alert.shadowRoot?.querySelector<HTMLButtonElement>('[part~="close"]')?.click();
    await alert.updateComplete;

    expect(alert.open).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
