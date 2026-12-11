import { afterEach, describe, expect, it, vi } from 'vitest';
import './panel.js';
import type { LmPanel } from './panel.js';

function createPanel(): LmPanel {
  const panel = document.createElement('lm-panel') as LmPanel;
  panel.heading = 'Inspector';
  panel.innerHTML = '<p>Body</p>';
  document.body.append(panel);
  return panel;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel', () => {
  it('renders a standalone region with header and content', async () => {
    const panel = createPanel();
    await panel.updateComplete;

    const header = panel.shadowRoot?.querySelector('[part~="header"]');
    expect(panel.getAttribute('role')).toBe('region');
    expect(header).not.toBeNull();
    expect(panel.textContent).toContain('Body');
    expect(panel.shadowRoot?.querySelector('[part~="title"]')?.textContent).toBe('Inspector');
  });

  it('can hide the header and becomes a neutral container', async () => {
    const panel = createPanel();
    panel.noHeader = true;
    await panel.updateComplete;

    expect(panel.shadowRoot?.querySelector('[part~="header"]')).toBeNull();
    expect(panel.hasAttribute('role')).toBe(false);
  });

  it('shows a grip handle when reorderable', async () => {
    const panel = createPanel();
    panel.reorderable = true;
    await panel.updateComplete;

    const handle = panel.shadowRoot?.querySelector('[part~="drag-handle"]');
    expect(handle).not.toBeNull();
    expect(handle?.querySelector('svg')).not.toBeNull();
  });

  it('emits pure close and detach events without acting', async () => {
    const panel = createPanel();
    panel.name = 'panel';
    panel.closable = true;
    panel.detachable = true;
    await panel.updateComplete;
    const onClose = vi.fn();
    const onDetach = vi.fn();
    panel.addEventListener('lm-panel-close', onClose);
    panel.addEventListener('lm-panel-detach', onDetach);

    panel.shadowRoot?.querySelector<HTMLButtonElement>('[part~="close"]')?.click();
    panel.shadowRoot?.querySelector<HTMLButtonElement>('[part~="detach"]')?.click();

    expect(onClose).toHaveBeenCalledOnce();
    expect(onDetach).toHaveBeenCalledOnce();
    const closeEvent = onClose.mock.calls[0]?.[0] as CustomEvent;
    const detachEvent = onDetach.mock.calls[0]?.[0] as CustomEvent;
    expect(closeEvent.detail).toEqual({ name: 'panel' });
    expect(detachEvent.detail).toEqual({ name: 'panel' });
    expect(closeEvent.cancelable).toBe(false);
    expect(detachEvent.cancelable).toBe(false);
    expect(panel.isConnected).toBe(true);
    expect(panel.collapsed).toBe(false);
  });

  it('collapses locally unless a parent cancels the request', async () => {
    const panel = createPanel();
    panel.collapsible = true;
    await panel.updateComplete;
    const content = panel.shadowRoot?.querySelector<HTMLElement>('[part~="content"]');
    const collapse = panel.shadowRoot?.querySelector<HTMLButtonElement>('[part~="collapse"]');

    collapse?.click();
    await panel.updateComplete;
    expect(panel.collapsed).toBe(true);
    expect(content?.hasAttribute('hidden')).toBe(true);

    panel.addEventListener('lm-panel-collapse-request', (event) => event.preventDefault());
    collapse?.click();
    await panel.updateComplete;
    expect(panel.collapsed).toBe(true);
  });

  it('renders stack disclosures through lm-details', async () => {
    const panel = createPanel();
    panel.panelMode = 'stack';
    panel.collapsible = true;
    await panel.updateComplete;
    await panel.updateComplete;

    const details = panel.shadowRoot?.querySelector<HTMLElement & { open: boolean }>('lm-details');
    expect(details).not.toBeNull();
    expect(details?.open).toBe(true);
    expect(panel.shadowRoot?.querySelector('[part~="collapse"]')).toBeNull();
  });

  it('emits a cancelable collapse request from the stack disclosure', async () => {
    const panel = createPanel();
    panel.panelMode = 'stack';
    panel.collapsible = true;
    await panel.updateComplete;
    await panel.updateComplete;
    const details = panel.shadowRoot?.querySelector<HTMLElement>('lm-details');
    const onRequest = vi.fn();
    panel.addEventListener('lm-panel-collapse-request', onRequest);

    details?.dispatchEvent(
      new CustomEvent('lm-toggle', { detail: { open: false }, bubbles: true, composed: true }),
    );
    await panel.updateComplete;
    await panel.updateComplete;

    expect(onRequest).toHaveBeenCalledOnce();
    expect((onRequest.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
      name: '',
      collapsed: true,
    });
    expect(panel.collapsed).toBe(true);

    panel.collapsed = false;
    panel.addEventListener('lm-panel-collapse-request', (event) => event.preventDefault());
    details?.dispatchEvent(
      new CustomEvent('lm-toggle', { detail: { open: false }, bubbles: true, composed: true }),
    );
    await panel.updateComplete;

    expect(panel.collapsed).toBe(false);
  });

  it('becomes a tabpanel controlled by a parent coordinator', async () => {
    const panel = createPanel();
    panel.panelMode = 'tab';
    panel.labelledBy = 'tab-id';
    panel.selected = true;
    await panel.updateComplete;

    expect(panel.getAttribute('role')).toBe('tabpanel');
    expect(panel.getAttribute('aria-labelledby')).toBe('tab-id');
    expect(panel.hasAttribute('hidden')).toBe(false);
    expect(panel.shadowRoot?.querySelector('[part~="header"]')?.hasAttribute('hidden')).toBe(true);

    panel.selected = false;
    await panel.updateComplete;
    expect(panel.hasAttribute('hidden')).toBe(true);
  });
});
