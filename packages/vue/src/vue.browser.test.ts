import { createApp, h, nextTick, type App, type VNode } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button, Dialog, Input, Table } from './index.js';
import type { LmButton } from '@lumbre-ui/components/button';
import type { LmInput } from '@lumbre-ui/components/input';
import type { LmTable } from '@lumbre-ui/components/table';

let container: HTMLDivElement;
let app: App | undefined;

function mount(render: () => VNode): void {
  app = createApp({ render });
  app.mount(container);
}

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
});

afterEach(() => {
  app?.unmount();
  app = undefined;
  container.remove();
});

describe('@lumbre-ui/vue in the browser', () => {
  it('applies props and children to the custom element', async () => {
    mount(() => h(Button, { variant: 'outline', size: 'sm' }, { default: () => 'Save' }));
    await nextTick();

    const element = container.querySelector<LmButton>('lm-button');
    expect(element).not.toBeNull();
    expect(element?.variant).toBe('outline');
    expect(element?.size).toBe('sm');
    expect(element?.textContent).toBe('Save');
  });

  it('sets object and boolean properties on nested wrappers', async () => {
    const columns = [{ key: 'name', label: 'Name' }];
    const rows = [{ id: 'ada', name: 'Ada Lovelace' }];

    mount(() =>
      h(
        Input,
        { label: 'Name', name: 'name', disabled: true },
        {
          default: () => h(Table, { caption: 'Team', columns, rows }),
        },
      ),
    );
    await nextTick();

    const input = container.querySelector<LmInput>('lm-input');
    const table = container.querySelector<LmTable>('lm-table');
    expect(input?.label).toBe('Name');
    expect(input?.name).toBe('name');
    expect(input?.disabled).toBe(true);
    expect(table?.columns).toEqual(columns);
    expect(table?.rows).toEqual(rows);
    expect(table?.caption).toBe('Team');
  });

  it('maps custom events to Vue listeners', async () => {
    const onInput = vi.fn();
    mount(() => h(Input, { label: 'Name', onLmInput: onInput }));
    await nextTick();

    const input = container.querySelector<LmInput>('lm-input');
    if (!input) throw new Error('Missing input');
    input.dispatchEvent(new CustomEvent('lm-input', { detail: { value: 'Ada' } }));

    expect(onInput).toHaveBeenCalledOnce();
    expect((onInput.mock.lastCall?.[0] as CustomEvent).detail).toEqual({ value: 'Ada' });
  });

  it('assigns named slots to the custom element', async () => {
    mount(() =>
      h(
        Dialog,
        { label: 'Edit profile', open: true },
        {
          default: () => h(Input, { label: 'Name', name: 'name' }),
          footer: () => h(Button, { type: 'submit' }, { default: () => 'Save' }),
        },
      ),
    );
    await nextTick();

    const button = container.querySelector<LmButton>('lm-button');
    const slotted = container.querySelector('[slot="footer"]');
    expect(button).not.toBeNull();
    expect(slotted).not.toBeNull();
    expect(slotted?.contains(button)).toBe(true);
  });
});
