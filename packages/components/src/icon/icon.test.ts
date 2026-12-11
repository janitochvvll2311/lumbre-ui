import { afterEach, describe, expect, it } from 'vitest';
import { builtInIcons } from './icons.generated.js';
import { getIcon, registerIcon } from './icons.js';
import './icon.js';
import type { LmIcon } from './icon.js';

function createIcon(): LmIcon {
  const icon = document.createElement('lm-icon') as LmIcon;
  document.body.append(icon);
  return icon;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-icon', () => {
  it('renders a registered icon', async () => {
    registerIcon('test-dot', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/></svg>');
    const icon = createIcon();
    icon.name = 'test-dot';
    await icon.updateComplete;

    expect(icon.shadowRoot?.querySelector('svg')).not.toBeNull();
  });

  it('is decorative without a label', async () => {
    const icon = createIcon();
    icon.name = 'check';
    await icon.updateComplete;

    const base = icon.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('aria-hidden')).toBe('true');
    expect(base?.getAttribute('role')).toBeNull();
  });

  it('exposes an accessible name when label is set', async () => {
    const icon = createIcon();
    icon.name = 'check';
    icon.label = 'Saved';
    await icon.updateComplete;

    const base = icon.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('role')).toBe('img');
    expect(base?.getAttribute('aria-label')).toBe('Saved');
    expect(base?.getAttribute('aria-hidden')).toBeNull();
  });

  it('reflects size and flip', async () => {
    const icon = createIcon();
    icon.size = 'sm';
    icon.flip = true;
    await icon.updateComplete;

    expect(icon.getAttribute('size')).toBe('sm');
    expect(icon.hasAttribute('flip')).toBe(true);
  });

  it('renders nothing for an unknown icon', async () => {
    const icon = createIcon();
    icon.name = 'does-not-exist';
    await icon.updateComplete;

    expect(icon.shadowRoot?.querySelector('svg')).toBeNull();
  });

  it('ships Lumbre icons with currentColor strokes at 1.5px', async () => {
    const icon = createIcon();
    icon.name = 'search';
    await icon.updateComplete;

    const svg = icon.shadowRoot?.querySelector('svg');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg?.getAttribute('stroke')).toBe('currentColor');
    expect(svg?.getAttribute('stroke-width')).toBe('1.5');
  });

  it('normalizes every shipped icon to the visual contract', () => {
    for (const [name, svg] of Object.entries(builtInIcons)) {
      expect(svg, name).toContain('viewBox="0 0 24 24"');
      expect(svg, name).toContain('stroke="currentColor"');
      expect(svg, name).toContain('stroke-width="1.5"');
      expect(svg, name).not.toContain('stroke-width="2"');
    }
  });

  it('lists the built-in Lumbre names', () => {
    expect(Object.keys(builtInIcons).sort()).toEqual([
      'archive',
      'binary',
      'book-open',
      'box',
      'braces',
      'check',
      'chevron-down',
      'chevron-left',
      'chevron-right',
      'chevron-up',
      'circle-check',
      'circle-x',
      'database',
      'file',
      'file-archive',
      'file-audio',
      'file-box',
      'file-chart-column',
      'file-code',
      'file-cog',
      'file-database',
      'file-image',
      'file-json',
      'file-key',
      'file-pen',
      'file-spreadsheet',
      'file-text',
      'file-type',
      'file-video',
      'film',
      'folder',
      'globe',
      'grip-vertical',
      'image',
      'info',
      'key-round',
      'link',
      'loader',
      'menu',
      'minus',
      'music',
      'palette',
      'plus',
      'presentation',
      'search',
      'square-code',
      'square-terminal',
      'table',
      'terminal',
      'text',
      'triangle-alert',
      'type',
      'x',
    ]);
  });

  it('resolves compatibility aliases to the canonical markup', () => {
    expect(getIcon('alert-triangle')).toBe(builtInIcons['triangle-alert']);
    expect(getIcon('close')).toBe(builtInIcons.x);
  });

  it('keeps every icon within the shared visual contract', () => {
    for (const [name, svg] of Object.entries(builtInIcons)) {
      expect(svg, name).toContain('viewBox="0 0 24 24"');
      expect(svg, name).toContain('stroke="currentColor"');
      expect(svg, name).toContain('stroke-linecap="round"');
      expect(svg, name).toContain('stroke-linejoin="round"');
      expect(svg, name).not.toMatch(/fill="(?!none|currentColor)/);
    }
  });
});
