import { afterEach, describe, expect, it } from 'vitest';
import './form.js';
import type { LmForm } from './form.js';

function createForm(): LmForm {
  const form = document.createElement('lm-form') as LmForm;
  form.innerHTML = '<input name="email" value="ada@example.com" />';
  document.body.append(form);
  return form;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-form', () => {
  it('wraps its children in a native form', async () => {
    const form = createForm();
    await new Promise((resolve) => setTimeout(resolve, 0));

    const nativeForm = form.querySelector('form');
    expect(nativeForm).not.toBeNull();
    expect(nativeForm?.querySelector('input[name="email"]')).not.toBeNull();
    expect(form.form).toBe(nativeForm);
    expect(form.querySelector('input')?.form).toBe(nativeForm);
  });

  it('adopts children added after connection', async () => {
    const form = createForm();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const input = document.createElement('input');
    input.name = 'name';
    form.append(input);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(form.form?.contains(input)).toBe(true);
  });

  it('forwards form attributes and methods', async () => {
    const form = createForm();
    form.action = '/save';
    form.method = 'post';
    form.noValidate = true;
    await form.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(form.form?.getAttribute('action')).toBe('/save');
    expect(form.form?.getAttribute('method')).toBe('post');
    expect(form.form?.noValidate).toBe(true);
    expect(form.checkValidity()).toBe(true);
  });
});
