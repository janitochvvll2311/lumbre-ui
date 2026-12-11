import '@lit-labs/ssr-client/lit-element-hydrate-support.js';
import { afterEach, describe, expect, it } from 'vitest';
import { resetIdCounter } from '@lumbre-ui/core';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import { resetViewport } from '@test-utils/viewport';
import type { LmButton } from './button/button.js';
import type { LmInput } from './input/input.js';
import type { LmSelect } from './select/select.js';

const supportsDeclarativeShadowDom = typeof document.body.setHTMLUnsafe === 'function';

const componentLoaders: Record<string, () => Promise<unknown>> = {
  button: () => import('./button/button.js'),
  input: () => import('./input/input.js'),
  select: async () => {
    await import('./option/option.js');
    await import('./select/select.js');
  },
};

async function serverFixture(name: string): Promise<string> {
  const response = await fetch(`/__ssr-fixture?name=${encodeURIComponent(name)}`);
  expect(response.ok).toBe(true);
  return response.text();
}

async function hydrateFixture(
  name: string,
  markPart: string,
  beforeImport?: () => void,
): Promise<HTMLElement> {
  const markup = await serverFixture(name);
  resetIdCounter();
  document.body.setHTMLUnsafe(markup);

  const element = document.body.querySelector<HTMLElement>(`:scope > lm-${name}`) as HTMLElement;
  expect(element).not.toBeNull();

  const shadow = element.shadowRoot;
  expect(shadow).not.toBeNull();
  const marked = shadow?.querySelector<HTMLElement>(`[part="${markPart}"]`);
  expect(marked).not.toBeNull();
  marked?.setAttribute('data-server-node', 'true');
  const rootCount = shadow?.childNodes.length;

  beforeImport?.();

  const load = componentLoaders[name];
  expect(load).toBeDefined();
  await load?.();

  await (element as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
  await new Promise((resolve) => requestAnimationFrame(resolve));

  expect(shadow?.childNodes.length).toBe(rootCount);
  expect(shadow?.querySelector('[data-server-node="true"]')).toBe(marked);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  resetViewport();
});

describe.skipIf(!supportsDeclarativeShadowDom)('SSR hydration in the browser', () => {
  it('hydrates form values without moving focus', async () => {
    const outside = document.createElement('button');
    outside.textContent = 'Outside';
    const input = (await hydrateFixture('input', 'input', () => {
      document.body.append(outside);
      outside.focus();
    })) as LmInput;

    expect(input.value).toBe('Ada');
    expect(document.activeElement).toBe(outside);
  });

  it('hydrates lm-button without replacing the server nodes', async () => {
    const button = (await hydrateFixture('button', 'base')) as LmButton;
    let clicks = 0;
    button.addEventListener('click', () => {
      clicks += 1;
    });

    button.click();

    expect(button.textContent).toContain('Save');
    expect(button.shadowRoot?.querySelector('[part="label"]')).not.toBeNull();
    expect(clicks).toBe(1);
  });

  it('hydrates lm-select and mounts the listbox only after opening', async () => {
    const markup = await serverFixture('select');
    expect(markup).not.toContain('part="listbox"');

    const select = (await hydrateFixture('select', 'trigger')) as LmSelect;
    expect(select.shadowRoot?.querySelector('[part="listbox"]')).toBeNull();

    select.click();
    await select.updateComplete;

    expect(select.open).toBe(true);
    expect(select.shadowRoot?.querySelector('[part="listbox"]')).not.toBeNull();
  });
});
