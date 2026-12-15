import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/components/code';
import { createCodeGroup, createInstallGroup } from './code-tabs.js';

function setup(): HTMLElement {
  const group = createCodeGroup('<lm-button>Save</lm-button>', 1);
  document.body.append(group);
  return group;
}

function tabs(group: HTMLElement): HTMLButtonElement[] {
  return [...group.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('framework code tabs', () => {
  it('is axe clean with every framework panel', async () => {
    const group = setup();

    await expectAxeClean(group);
    expect(tabs(group)).toHaveLength(4);
  });

  it('switches panels with the keyboard and keeps focus in the tab list', () => {
    const group = setup();
    const [html, lit, react, vue] = tabs(group);
    html?.focus();

    html?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(lit?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(lit);

    lit?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(vue?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(vue);

    vue?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(react?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(react);
  });

  it('only exposes the selected panel to focus and assistive technology', () => {
    const group = setup();
    const panels = [...group.querySelectorAll<HTMLElement>('[role="tabpanel"]')];

    expect(panels.map((panel) => panel.hidden)).toEqual([false, true, true, true]);
    expect(panels[0]?.querySelector('lm-code')).not.toBeNull();
  });

  it('is axe clean with Bun/npm installation tabs', async () => {
    const group = createInstallGroup('bun add @lumbre-ui/components @lumbre-ui/core lit', 2);
    document.body.append(group);

    await expectAxeClean(group);
    expect(tabs(group).map((tab) => tab.textContent)).toEqual(['Bun', 'npm']);
  });

  it('reverses arrow navigation in RTL containers', () => {
    const group = setup();
    group.style.direction = 'rtl';
    const [html, lit] = tabs(group);
    html?.focus();

    html?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(lit?.getAttribute('aria-selected')).toBe('true');

    lit?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(html?.getAttribute('aria-selected')).toBe('true');
  });
});
