import { afterEach, describe, expect, it, vi } from 'vitest';
import './button.js';
import type { LmButton } from './button.js';

function createButton(text = 'Save'): LmButton {
  const button = document.createElement('lm-button') as LmButton;
  button.textContent = text;
  document.body.append(button);
  return button;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-button', () => {
  it('renders a native button in the shadow root', async () => {
    const element = createButton();
    await element.updateComplete;

    const button = element.shadowRoot?.querySelector('button');
    expect(button).toBeInstanceOf(HTMLButtonElement);
    expect(button?.disabled).toBe(false);
  });

  it('reflects variant, tone and size', async () => {
    const element = createButton();
    element.variant = 'outline';
    element.tone = 'danger';
    element.size = 'sm';
    await element.updateComplete;

    expect(element.getAttribute('variant')).toBe('outline');
    expect(element.getAttribute('tone')).toBe('danger');
    expect(element.getAttribute('size')).toBe('sm');
  });

  it('does not click when disabled', async () => {
    const element = createButton();
    element.disabled = true;
    await element.updateComplete;

    const listener = vi.fn();
    element.addEventListener('click', listener);
    element.shadowRoot?.querySelector('button')?.click();

    expect(listener).not.toHaveBeenCalled();
  });

  it('shows a spinner and marks itself busy while loading', async () => {
    const element = createButton();
    element.loading = true;
    await element.updateComplete;

    const button = element.shadowRoot?.querySelector('button');
    expect(button?.getAttribute('aria-busy')).toBe('true');
    expect(element.shadowRoot?.querySelector('.spinner')).not.toBeNull();
  });

  it('forwards aria-label to the internal button', async () => {
    const element = createButton('');
    element.ariaLabel = 'Delete account';
    await element.updateComplete;

    const button = element.shadowRoot?.querySelector('button');
    expect(button?.getAttribute('aria-label')).toBe('Delete account');
  });

  it('submits the associated form when type is submit', async () => {
    const form = document.createElement('form');
    const element = createButton('Submit');
    element.type = 'submit';
    form.append(element);
    document.body.append(form);

    const listener = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', listener);
    await element.updateComplete;

    element.click();
    await Promise.resolve();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('does not submit when the click is prevented', async () => {
    const form = document.createElement('form');
    const element = createButton('Submit');
    element.type = 'submit';
    form.append(element);
    document.body.append(form);

    const listener = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', listener);
    element.addEventListener('click', (event) => event.preventDefault());
    await element.updateComplete;

    element.click();
    await Promise.resolve();
    expect(listener).not.toHaveBeenCalled();
  });
});
