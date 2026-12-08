import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button, Input, Window } from './index.js';
import type { LmButton } from '@lumbre-ui/components/button';
import type { LmInput } from '@lumbre-ui/components/input';
import type { LmWindow } from '@lumbre-ui/components/window';

let container: HTMLDivElement;
let root: Root;
const reactEnvironment = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean;
};

beforeEach(() => {
  reactEnvironment.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  delete reactEnvironment.IS_REACT_ACT_ENVIRONMENT;
});

describe('@lumbre-ui/react in the browser', () => {
  it('applies props and children to the custom element', async () => {
    await act(async () => {
      root.render(createElement(Button, { variant: 'outline', size: 'sm' }, 'Save'));
    });

    const element = container.querySelector<LmButton>('lm-button');
    expect(element).not.toBeNull();
    expect(element?.variant).toBe('outline');
    expect(element?.size).toBe('sm');
    expect(element?.textContent).toBe('Save');
  });

  it('forwards children through nested wrappers', async () => {
    await act(async () => {
      root.render(
        createElement(
          Window,
          { open: true, heading: 'Inspector' },
          createElement(Input, { label: 'Name', name: 'name' }),
        ),
      );
    });

    const windowElement = container.querySelector<LmWindow>('lm-window');
    const input = container.querySelector<LmInput>('lm-input');
    expect(windowElement?.open).toBe(true);
    expect(windowElement?.heading).toBe('Inspector');
    expect(input?.label).toBe('Name');
    expect(input?.name).toBe('name');
  });

  it('maps custom events to React props', async () => {
    const onInput = vi.fn();
    await act(async () => {
      root.render(createElement(Input, { label: 'Name', onLmInput: onInput }));
    });

    const input = container.querySelector<LmInput>('lm-input');
    if (!input) throw new Error('Missing input');
    await act(async () => {
      input.dispatchEvent(new CustomEvent('lm-input', { detail: { value: 'Ada' } }));
    });

    expect(onInput).toHaveBeenCalledOnce();
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'Ada' });
  });
});
