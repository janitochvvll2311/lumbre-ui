import { afterEach, describe, expect, it, vi } from 'vitest';
import { FormControlController, type FormControlHost } from './form-control.js';

function createInternals() {
  const states = new Set<string>();
  let valid = true;
  let message = '';

  const internals = {
    form: null as HTMLFormElement | null,
    validity: { valid: true } as ValidityState,
    get validationMessage() {
      return message;
    },
    willValidate: true,
    setFormValue: vi.fn(),
    setValidity: vi.fn((flags: ValidityStateFlags, nextMessage = '') => {
      valid = !Object.values(flags).some(Boolean);
      message = nextMessage;
      internals.validity = { valid } as ValidityState;
    }),
    checkValidity: vi.fn(() => valid),
    reportValidity: vi.fn(() => valid),
    states: {
      add: (state: string) => states.add(state),
      delete: (state: string) => states.delete(state),
    },
  };

  return {
    internals: internals as unknown as ElementInternals,
    states,
    isValid: () => valid,
  };
}

function createHost(internals: ElementInternals) {
  const form = document.createElement('form');
  const host = document.createElement('div') as unknown as FormControlHost & {
    attachInternals: () => ElementInternals;
  };

  host.name = 'email';
  host.value = '';
  host.disabled = false;
  host.required = false;
  host.addController = vi.fn();
  host.requestUpdate = vi.fn();
  host.attachInternals = () => internals;

  form.append(host);
  document.body.append(form);

  return { form, host };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('FormControlController', () => {
  it('syncs the value into the form', () => {
    const { internals } = createInternals();
    const { host } = createHost(internals);
    const controller = new FormControlController(host);

    host.value = 'ada@example.com';
    controller.sync();

    expect(internals.setFormValue).toHaveBeenCalledWith('ada@example.com');
  });

  it('validates required fields', () => {
    const { internals, states } = createInternals();
    const { host } = createHost(internals);
    const controller = new FormControlController(host);

    host.required = true;
    controller.validate();

    expect(internals.setValidity).toHaveBeenCalledWith(
      { valueMissing: true },
      'Please fill out this field.',
    );
    expect(states.has('invalid')).toBe(true);
  });

  it('clears the invalid state when the value is present', () => {
    const { internals, states } = createInternals();
    const { host } = createHost(internals);
    const controller = new FormControlController(host);

    host.required = true;
    controller.validate();
    host.value = 'ada@example.com';
    controller.validate();

    expect(states.has('valid')).toBe(true);
    expect(states.has('invalid')).toBe(false);
  });

  it('sets custom validity', () => {
    const { internals } = createInternals();
    const { host } = createHost(internals);
    const controller = new FormControlController(host);

    controller.setValidity({ patternMismatch: true }, 'Use a work email');

    expect(internals.setValidity).toHaveBeenCalledWith(
      { patternMismatch: true },
      'Use a work email',
      undefined,
    );
  });

  it('resets to the default value', () => {
    const { internals } = createInternals();
    const { host } = createHost(internals);
    const controller = new FormControlController(host);
    host.setAttribute('value', 'default@example.com');
    host.value = 'typed@example.com';

    controller.reset();

    expect(host.value).toBe('default@example.com');
  });

  it('restores a string state', () => {
    const { internals } = createInternals();
    const { host } = createHost(internals);
    const controller = new FormControlController(host);

    controller.restore('restored@example.com');

    expect(host.value).toBe('restored@example.com');
  });

  it('tracks form-disabled state', () => {
    const { internals } = createInternals();
    const { host } = createHost(internals);
    const controller = new FormControlController(host);

    controller.formDisabledCallback(true);

    expect(controller.disabled).toBe(true);
    expect(host.requestUpdate).toHaveBeenCalled();
  });

  it('falls back to the closest form without internals', () => {
    const { internals } = createInternals();
    const { host, form } = createHost(internals);
    const controller = new FormControlController(host);

    expect(controller.form).toBe(form);
  });
});
