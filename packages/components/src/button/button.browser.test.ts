import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import './button.js';
import { buttonStyles } from './button.styles.js';
import type { LmButton } from './button.js';

async function renderButton(content = 'Save'): Promise<LmButton> {
  const main = document.createElement('main');
  const button = document.createElement('lm-button') as LmButton;
  button.textContent = content;
  main.append(button);
  document.body.append(main);
  await button.updateComplete;
  return button;
}

afterEach(() => {
  document.body.replaceChildren();
  document.head.querySelectorAll('style[data-test]').forEach((style) => style.remove());
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-button in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const button = await renderButton();

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await button.updateComplete;

      await expectAxeClean();
    }
  });

  it('delegates focus to the native button', async () => {
    const button = await renderButton();

    button.focus();

    expect(document.activeElement).toBe(button);
    expect(button.shadowRoot?.activeElement?.tagName).toBe('BUTTON');
  });

  it('is operable with the keyboard', async () => {
    const button = await renderButton();
    let clicks = 0;
    button.addEventListener('click', () => {
      clicks += 1;
    });

    button.focus();
    await userEvent.keyboard('{Enter}');

    expect(clicks).toBe(1);
  });

  it('includes name and value when submitting implicitly with Enter', async () => {
    const form = document.createElement('form');
    const input = document.createElement('input');
    input.name = 'query';
    input.value = 'lumbre';

    const button = document.createElement('lm-button') as LmButton;
    button.textContent = 'Search';
    button.type = 'submit';
    button.name = 'intent';
    button.value = 'search';
    form.append(input, button);
    document.body.append(form);
    await button.updateComplete;

    const capture: { submitter?: HTMLElement | null; data?: FormData } = {};
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      capture.submitter = (event as SubmitEvent).submitter;
      capture.data = new FormData(form, capture.submitter ?? undefined);
    });

    input.focus();
    await userEvent.keyboard('{Enter}');

    expect(capture.submitter?.getAttribute('name')).toBe('intent');
    expect(capture.data?.get('intent')).toBe('search');
    expect(capture.data?.get('query')).toBe('lumbre');
  });

  it('keeps the hidden submitter invisible against author button rules', async () => {
    const style = document.createElement('style');
    style.dataset.test = 'true';
    style.textContent = 'button { display: inline-flex; }';
    document.head.append(style);

    const form = document.createElement('form');
    const button = document.createElement('lm-button') as LmButton;
    button.textContent = 'Save';
    button.type = 'submit';
    button.name = 'intent';
    button.value = 'save';
    form.append(button);
    document.body.append(form);
    await button.updateComplete;

    const submitter = form.querySelector<HTMLElement>('[data-lm-submitter]');

    expect(submitter).not.toBeNull();
    expect(getComputedStyle(submitter as HTMLElement).display).toBe('none');
    expect(submitter?.getAttribute('aria-hidden')).toBe('true');
  });

  it('creates the submitter when the form is associated late', async () => {
    const button = document.createElement('lm-button') as LmButton;
    button.textContent = 'Save';
    button.type = 'submit';
    button.name = 'intent';
    button.value = 'save';
    button.setAttribute('form', 'late-form');
    document.body.append(button);
    await button.updateComplete;

    const form = document.createElement('form');
    form.id = 'late-form';
    const input = document.createElement('input');
    input.name = 'query';
    input.value = 'lumbre';
    form.append(input);
    document.body.append(form);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(form.querySelector('[data-lm-submitter]')).not.toBeNull();

    const capture: { data?: FormData } = {};
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      capture.data = new FormData(form, (event as SubmitEvent).submitter ?? undefined);
    });

    input.focus();
    await userEvent.keyboard('{Enter}');

    expect(capture.data?.get('intent')).toBe('save');
    expect(capture.data?.get('query')).toBe('lumbre');
  });

  it('covers RTL, forced colors, motion preferences and states', async () => {
    document.documentElement.dir = 'rtl';
    const button = await renderButton('Guardar');
    button.variant = 'outline';
    button.tone = 'danger';
    await button.updateComplete;
    expect(button.getAttribute('variant')).toBe('outline');
    expect(button.getAttribute('tone')).toBe('danger');
    expect(getComputedStyle(button).direction).toBe('rtl');

    button.disabled = true;
    await button.updateComplete;
    expect(button.shadowRoot?.querySelector('button')?.disabled).toBe(true);
    button.disabled = false;

    button.loading = true;
    await button.updateComplete;
    expect(button.shadowRoot?.querySelector('button')?.getAttribute('aria-busy')).toBe('true');
    expect(buttonStyles.cssText).toContain('prefers-reduced-motion: reduce');
    expect(buttonStyles.cssText).toContain('forced-colors: active');
    expect(buttonStyles.cssText).toContain('ButtonText');
    await expectAxeClean();
  });

  it('meets the touch target on mobile for size sm', async () => {
    setViewport('mobile');
    const button = await renderButton();
    button.size = 'sm';
    await button.updateComplete;

    const native = button.shadowRoot?.querySelector('button');
    const rect = native?.getBoundingClientRect();

    expect(rect?.height).toBeGreaterThanOrEqual(44);
    expect(rect?.width).toBeGreaterThanOrEqual(44);
  });
});
