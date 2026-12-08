import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetViewport, setViewport } from '@test-utils/viewport';
import './menu.js';
import './menu-item.js';
import type { LmMenu } from './menu.js';
import type { LmMenuItem } from './menu-item.js';

function createMenu(): {
  menu: LmMenu;
  trigger: HTMLButtonElement;
  items: LmMenuItem[];
  submenu: LmMenu;
  submenuItems: LmMenuItem[];
} {
  const menu = document.createElement('lm-menu') as LmMenu;
  const trigger = document.createElement('button');
  trigger.slot = 'trigger';
  trigger.textContent = 'Menu';

  const profile = document.createElement('lm-menu-item') as LmMenuItem;
  profile.textContent = 'Profile';

  const more = document.createElement('lm-menu-item') as LmMenuItem;
  more.textContent = 'More';

  const submenu = document.createElement('lm-menu') as LmMenu;
  submenu.slot = 'submenu';
  const settings = document.createElement('lm-menu-item') as LmMenuItem;
  settings.textContent = 'Settings';
  const help = document.createElement('lm-menu-item') as LmMenuItem;
  help.textContent = 'Help';
  submenu.append(settings, help);
  more.append(submenu);

  const disabled = document.createElement('lm-menu-item') as LmMenuItem;
  disabled.textContent = 'Archive';
  disabled.disabled = true;

  menu.append(trigger, profile, more, disabled);
  document.body.append(menu);
  return {
    menu,
    trigger,
    items: [profile, more, disabled],
    submenu,
    submenuItems: [settings, help],
  };
}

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

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  resetViewport();
});

describe('lm-menu', () => {
  it('opens from the trigger with menu semantics', async () => {
    const { menu, trigger } = createMenu();
    await menu.updateComplete;

    trigger.click();
    await menu.updateComplete;

    expect(menu.open).toBe(true);
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menu.shadowRoot?.querySelector('[role="menu"]')).not.toBeNull();
  });

  it('moves focus between items and skips disabled ones', async () => {
    const { menu, trigger, items } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    const [profile, more] = items;
    profile!.focus();
    keydown(profile!, 'ArrowDown');
    expect(more!.shadowRoot?.querySelector<HTMLElement>('[part="link"]')).toBeTruthy();
    expect(document.activeElement).toBe(more);

    keydown(more!, 'ArrowDown');
    expect(document.activeElement).toBe(profile);
  });

  it('opens a submenu with ArrowRight and closes it with ArrowLeft', async () => {
    const { menu, trigger, items, submenu, submenuItems } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    const more = items[1]!;
    more.focus();
    keydown(more, 'ArrowRight');
    await menu.updateComplete;
    await submenu.updateComplete;
    submenu.focus();

    expect(submenu.open).toBe(true);
    expect(more.expanded).toBe(true);
    expect(document.activeElement).toBe(submenuItems[0]);

    keydown(submenuItems[0]!, 'ArrowLeft');
    await menu.updateComplete;
    await submenu.updateComplete;

    expect(submenu.open).toBe(false);
    expect(document.activeElement).toBe(more);
  });

  it('closes a submenu after the 50 ms safe-loop grace', async () => {
    const { items } = createMenu();
    const more = items[1]!;
    await more.updateComplete;
    more.openSubmenu();
    await more.submenuElement?.updateComplete;
    expect(more.submenuElement?.open).toBe(true);

    more.dispatchEvent(
      new PointerEvent('pointerleave', { clientX: 10, clientY: 10, bubbles: true }),
    );
    vi.advanceTimersByTime(49);
    expect(more.submenuElement?.open).toBe(true);

    vi.advanceTimersByTime(1);
    expect(more.submenuElement?.open).toBe(false);
    expect(more.expanded).toBe(false);
  });

  it('closes the menu when a leaf item activates', async () => {
    const { menu, trigger, items } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    items[0]!.shadowRoot?.querySelector<HTMLElement>('[part="link"]')?.click();
    await menu.updateComplete;

    expect(menu.open).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('navigates into a submenu inside the sheet and comes back', async () => {
    setViewport('mobile');
    const { menu, trigger, items, submenu } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    const more = items[1]!;
    more.shadowRoot?.querySelector<HTMLElement>('[part="link"]')?.click();
    await menu.updateComplete;
    await submenu.updateComplete;

    expect(menu.hasAttribute('data-navigation-active')).toBe(true);
    expect(more.hasAttribute('data-navigation-parent')).toBe(true);
    expect(more.expanded).toBe(true);
    expect(submenu.open).toBe(false);
    expect(submenu.shadowRoot?.querySelector('[part~="navigation-header"]')).not.toBeNull();
    expect(
      submenu.shadowRoot?.querySelector('[part~="navigation-title"]')?.textContent?.trim(),
    ).toBe('More');

    submenu.shadowRoot?.querySelector<HTMLButtonElement>('[part~="back"]')?.click();
    await menu.updateComplete;
    await submenu.updateComplete;
    await Promise.resolve();

    expect(menu.hasAttribute('data-navigation-active')).toBe(false);
    expect(more.hasAttribute('data-navigation-parent')).toBe(false);
    expect(more.expanded).toBe(false);
    expect(document.activeElement).toBe(more);
  });

  it('navigates the sheet with the keyboard and backs out with ArrowLeft', async () => {
    setViewport('mobile');
    const { menu, trigger, items, submenu, submenuItems } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    const more = items[1]!;
    more.focus();
    keydown(more, 'ArrowRight');
    await menu.updateComplete;
    await submenu.updateComplete;
    await Promise.resolve();

    expect(menu.hasAttribute('data-navigation-active')).toBe(true);
    expect(document.activeElement).toBe(submenuItems[0]);

    keydown(submenuItems[0]!, 'ArrowLeft');
    await menu.updateComplete;
    await submenu.updateComplete;
    await Promise.resolve();

    expect(menu.hasAttribute('data-navigation-active')).toBe(false);
    expect(document.activeElement).toBe(more);
  });

  it('backs out with Escape without closing the sheet', async () => {
    setViewport('mobile');
    const { menu, trigger, items, submenu, submenuItems } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    items[1]!.shadowRoot?.querySelector<HTMLElement>('[part="link"]')?.click();
    await menu.updateComplete;
    await submenu.updateComplete;

    const event = keydown(submenuItems[0]!, 'Escape');
    await menu.updateComplete;
    await submenu.updateComplete;
    await Promise.resolve();

    expect(event.defaultPrevented).toBe(true);
    expect(menu.open).toBe(true);
    expect(menu.hasAttribute('data-navigation-active')).toBe(false);
    expect(document.activeElement).toBe(items[1]);
  });

  it('closes the whole sheet when a nested leaf activates', async () => {
    setViewport('mobile');
    const { menu, trigger, items, submenu, submenuItems } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    items[1]!.shadowRoot?.querySelector<HTMLElement>('[part="link"]')?.click();
    await menu.updateComplete;
    await submenu.updateComplete;

    submenuItems[0]!.shadowRoot?.querySelector<HTMLElement>('[part="link"]')?.click();
    await menu.updateComplete;

    expect(menu.open).toBe(false);
    expect(menu.hasAttribute('data-navigation-active')).toBe(false);
    expect(items[1]!.expanded).toBe(false);
  });
});
