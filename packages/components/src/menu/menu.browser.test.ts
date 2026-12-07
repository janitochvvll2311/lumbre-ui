import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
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
  const main = document.createElement('main');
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

  menu.append(trigger, profile, more);
  main.append(menu);
  document.body.append(main);
  return { menu, trigger, items: [profile, more], submenu, submenuItems: [settings, help] };
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('lm-menu in the browser', () => {
  it('has no axe violations in light and dark themes while open', async () => {
    const { menu, trigger } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await menu.updateComplete;
      await expectAxeClean();
    }
  });

  it('navigates with the keyboard and opens a nested submenu', async () => {
    const { menu, trigger, items, submenu, submenuItems } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    items[0]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(items[1]);

    await userEvent.keyboard('{ArrowRight}');
    await submenu.updateComplete;
    await Promise.all(submenuItems.map((item) => item.updateComplete));
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(submenu.open).toBe(true);
    expect(document.activeElement).toBe(submenuItems[0]);

    await userEvent.keyboard('{ArrowLeft}');
    await submenu.updateComplete;
    expect(submenu.open).toBe(false);
    expect(document.activeElement).toBe(items[1]);
  });

  it('opens a submenu on hover and keeps it inside the viewport', async () => {
    const { menu, trigger, items, submenu } = createMenu();
    await menu.updateComplete;
    trigger.click();
    await menu.updateComplete;

    items[1]!.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
    await submenu.updateComplete;

    expect(submenu.open).toBe(true);
    const surface = submenu.shadowRoot?.querySelector<HTMLElement>('[part="surface"]');
    const rect = surface?.getBoundingClientRect();
    expect(rect?.left).toBeGreaterThanOrEqual(-1);
    expect(rect?.right).toBeLessThanOrEqual(window.innerWidth + 1);
  });
});
