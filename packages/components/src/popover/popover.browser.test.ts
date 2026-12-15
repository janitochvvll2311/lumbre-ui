import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './popover.js';
import type { LmPopover } from './popover.js';

function createPopover(): {
  popover: LmPopover;
  trigger: HTMLButtonElement;
  input: HTMLInputElement;
} {
  const main = document.createElement('main');
  const popover = document.createElement('lm-popover') as LmPopover;
  const trigger = document.createElement('button');
  trigger.textContent = 'Filters';
  trigger.slot = 'trigger';
  const input = document.createElement('input');
  input.setAttribute('aria-label', 'Search');
  popover.append(trigger, input);
  main.append(popover);
  document.body.append(main);
  return { popover, trigger, input };
}

afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
  document.documentElement.removeAttribute('data-lm-theme');
  resetViewport();
});

describe('lm-popover in the browser', () => {
  it('opens with dialog semantics and is axe clean while open', async () => {
    const { popover, trigger } = createPopover();
    await popover.updateComplete;
    trigger.click();
    await popover.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(popover.open).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(popover.shadowRoot?.querySelector('[part~="dialog"]')?.getAttribute('role')).toBe(
      'dialog',
    );
    await expectAxeClean();
  });

  it('moves focus into content, closes with Escape and restores the trigger', async () => {
    const { popover, trigger, input } = createPopover();
    await popover.updateComplete;
    trigger.focus();
    trigger.click();
    await popover.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(document.activeElement).toBe(input);
    await userEvent.keyboard('{Escape}');
    await popover.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(popover.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('switches to sheet presentation on mobile', async () => {
    setViewport('mobile');
    const { popover, trigger } = createPopover();
    await popover.updateComplete;
    trigger.click();
    await popover.updateComplete;

    expect(popover.resolvedPresentation).toBe('sheet');
    expect(popover.shadowRoot?.querySelector('[part~="backdrop"]')).not.toBeNull();
    await userEvent.keyboard('{Escape}');
  });
});
