import { afterEach, describe, expect, it } from 'vitest';
import { createCodeGroup, isTabbedPage } from './code-tabs.js';

function setup(source = '<lm-button>Save</lm-button>'): HTMLElement {
  const group = createCodeGroup(source, 1);
  document.body.append(group);
  return group;
}

function tabs(group: HTMLElement): HTMLButtonElement[] {
  return [...group.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
}

function panels(group: HTMLElement): HTMLElement[] {
  return [...group.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('createCodeGroup', () => {
  it('renders one tab and one panel per framework', () => {
    const group = setup();

    expect(tabs(group).map((tab) => tab.textContent)).toEqual(['HTML', 'Lit', 'React', 'Vue']);
    expect(panels(group)).toHaveLength(4);
    expect(group.querySelectorAll('lm-code')).toHaveLength(4);
  });

  it('selects HTML first and hides the other panels', () => {
    const group = setup();
    const [html, lit] = tabs(group);

    expect(html?.getAttribute('aria-selected')).toBe('true');
    expect(html?.tabIndex).toBe(0);
    expect(lit?.getAttribute('aria-selected')).toBe('false');
    expect(lit?.tabIndex).toBe(-1);
    expect(panels(group).map((panel) => panel.hidden)).toEqual([false, true, true, true]);
  });

  it('links tabs and panels with unique ids', () => {
    const group = setup();
    const ids = tabs(group).map((tab) => tab.getAttribute('aria-controls'));

    expect(new Set(ids).size).toBe(4);
    for (const id of ids) {
      expect(document.getElementById(id ?? '')).not.toBeNull();
    }
  });

  it('activates a tab on click', () => {
    const group = setup();
    tabs(group)[2]?.click();

    expect(tabs(group)[2]?.getAttribute('aria-selected')).toBe('true');
    expect(panels(group).map((panel) => panel.hidden)).toEqual([true, true, false, true]);
  });

  it('moves selection and focus with arrow keys', () => {
    const group = setup();
    const [first, second, , last] = tabs(group);
    first?.focus();

    first?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(second?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(second);

    second?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(last?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(last);

    last?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(first?.getAttribute('aria-selected')).toBe('true');

    first?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(last?.getAttribute('aria-selected')).toBe('true');
  });

  it('supports Home and End', () => {
    const group = setup();
    const [first, , , last] = tabs(group);

    last?.focus();
    last?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(first?.getAttribute('aria-selected')).toBe('true');

    first?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(last?.getAttribute('aria-selected')).toBe('true');
  });
});

describe('tabbed page rollout', () => {
  it('enables pages from the reviewed allowlist only', () => {
    for (const slug of [
      'components/accordion',
      'components/alert',
      'components/badge',
      'components/breadcrumb',
      'components/button',
      'components/card',
      'components/checkbox',
      'components/code',
      'components/code-editor',
      'components/color-picker',
      'components/color-swatch',
      'components/column',
      'components/date-picker',
      'components/date-range-picker',
      'components/details',
      'components/dialog',
      'components/divider',
      'components/drawer',
      'components/dropzone',
      'components/empty-state',
      'components/field',
      'components/file-icon',
      'components/file-picker',
      'components/file-preview',
      'components/flag',
      'components/form',
      'components/grid',
      'components/icon',
      'components/input',
      'components/list',
      'components/markdown',
      'components/menu',
      'components/page-grid',
      'components/pagination',
      'components/panel',
      'components/panel-group',
      'components/panel-zone',
      'components/phone-input',
      'components/popover',
      'components/progress',
      'components/radio',
      'components/radio-group',
      'components/row',
      'components/scrollbar',
      'components/select',
      'components/skeleton',
      'components/slider',
      'components/spinner',
      'components/switch',
      'components/table',
      'components/tabs',
      'components/textarea',
      'components/time-picker',
      'components/timezone-picker',
      'components/toast',
      'components/tooltip',
      'components/tree',
      'components/window',
    ]) {
      expect(isTabbedPage(slug)).toBe(true);
    }

    expect(isTabbedPage('components/calendar')).toBe(false);
    expect(isTabbedPage(undefined)).toBe(false);
  });
});
