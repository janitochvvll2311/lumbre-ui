import { afterEach, describe, expect, it, vi } from 'vitest';
import './popover.js';
import type { LmPopover } from './popover.js';

function keydown(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

function createPopover(options: { trigger?: 'click' | 'manual'; disabled?: boolean } = {}) {
  const popover = document.createElement('lm-popover') as LmPopover;
  if (options.trigger) popover.trigger = options.trigger;
  if (options.disabled) popover.disabled = true;

  const trigger = document.createElement('button');
  trigger.slot = 'trigger';
  trigger.textContent = 'Filters';

  const content = document.createElement('div');
  const input = document.createElement('input');
  input.setAttribute('aria-label', 'Search');
  content.append(input);

  popover.append(trigger, content);
  document.body.append(popover);
  return { popover, trigger, content, input };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-popover', () => {
  it('opens from the trigger with dialog semantics', async () => {
    const { popover, trigger } = createPopover();
    await popover.updateComplete;

    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await popover.updateComplete;

    expect(popover.open).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    const dialog = popover.shadowRoot?.querySelector('[part~="dialog"]');
    expect(dialog?.getAttribute('role')).toBe('dialog');
    expect(dialog?.getAttribute('aria-label')).toBe('Filters');
    expect(trigger.getAttribute('aria-controls')).toBe(dialog?.id);
  });

  it('focuses the first focusable content when opening', async () => {
    const { popover, trigger, input } = createPopover();
    trigger.focus();
    await popover.updateComplete;

    trigger.click();
    await popover.updateComplete;
    await Promise.resolve();

    expect(document.activeElement).toBe(input);
  });

  it('closes with Escape and returns focus to the trigger', async () => {
    const { popover, trigger } = createPopover();
    trigger.focus();
    await popover.updateComplete;

    trigger.click();
    await popover.updateComplete;
    await Promise.resolve();

    keydown(document.body, 'Escape');
    await popover.updateComplete;

    expect(popover.open).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('honours the manual trigger', async () => {
    const { popover, trigger } = createPopover({ trigger: 'manual' });
    await popover.updateComplete;

    trigger.click();
    await popover.updateComplete;
    expect(popover.open).toBe(false);

    popover.show();
    await popover.updateComplete;
    expect(popover.open).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('does not open when disabled', async () => {
    const { popover, trigger } = createPopover({ disabled: true });
    await popover.updateComplete;

    trigger.click();
    await popover.updateComplete;

    expect(popover.open).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('uses aria-label over the trigger text and emits open/close', async () => {
    const { popover, trigger } = createPopover();
    popover.ariaLabel = 'Advanced filters';
    const onOpen = vi.fn();
    const onClose = vi.fn();
    popover.addEventListener('lm-open', onOpen);
    popover.addEventListener('lm-close', onClose);
    await popover.updateComplete;

    trigger.click();
    await popover.updateComplete;

    expect(popover.shadowRoot?.querySelector('[part~="dialog"]')?.getAttribute('aria-label')).toBe(
      'Advanced filters',
    );
    expect(onOpen).toHaveBeenCalledOnce();

    trigger.click();
    await popover.updateComplete;
    await Promise.resolve();

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('restores trigger ARIA attributes when disconnected', async () => {
    const { popover, trigger } = createPopover();
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    await popover.updateComplete;

    popover.remove();

    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});
