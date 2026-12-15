import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './file-icon.js';
import type { LmFileIcon } from './file-icon.js';
import { fileIconStyles } from './file-icon.styles.js';

function file(name: string, type = ''): File {
  return new File(['content'], name, { type });
}

function createIcon(options: Partial<LmFileIcon> = {}): LmFileIcon {
  const main = document.createElement('main');
  const icon = document.createElement('lm-file-icon') as LmFileIcon;
  Object.assign(icon, options);
  main.append(icon);
  document.body.append(main);
  return icon;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-file-icon in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const icon = createIcon({
      file: file('report.final.pdf', 'application/pdf'),
      label: 'PDF report',
    });
    await icon.updateComplete;

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await icon.updateComplete;
      await expectAxeClean();
    }
  });

  it('has no axe violations when decorative', async () => {
    createIcon({ file: file('photo.png', 'image/png') });
    await expectAxeClean();
  });

  it('renders the extension badge over the icon', async () => {
    const icon = createIcon({
      file: file('data.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
    });
    await icon.updateComplete;

    const base = icon.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    const badge = icon.shadowRoot?.querySelector<HTMLElement>('[part~="extension"]');
    expect(badge?.textContent).toBe('XLSX');

    const baseRect = base?.getBoundingClientRect();
    const badgeRect = badge?.getBoundingClientRect();
    if (!baseRect || !badgeRect) throw new Error('Missing badge geometry');

    expect(baseRect.width).toBeGreaterThan(0);
    expect(badgeRect.left).toBeGreaterThan(baseRect.left + baseRect.width * 0.4);
    expect(badgeRect.top).toBeGreaterThan(baseRect.top + baseRect.height * 0.6);
    expect(badgeRect.left).toBeLessThan(baseRect.right);
    expect(badgeRect.top).toBeLessThan(baseRect.bottom);
    expect(badgeRect.right).toBeGreaterThan(baseRect.right);
    expect(badgeRect.bottom).toBeGreaterThan(baseRect.bottom);
  });

  it('colors the icon and the extension badge independently', async () => {
    const icon = createIcon({
      name: 'report.pdf',
      mimeType: 'application/pdf',
      color: 'rgb(220, 38, 38)',
      extensionColor: 'rgb(70, 102, 224)',
    });
    await icon.updateComplete;

    const documentPart = icon.shadowRoot?.querySelector<HTMLElement>('[part~="icon"]');
    const badge = icon.shadowRoot?.querySelector<HTMLElement>('[part~="extension"]');
    expect(documentPart ? getComputedStyle(documentPart).color : '').toBe('rgb(220, 38, 38)');
    expect(badge ? getComputedStyle(badge).color : '').toBe('rgb(70, 102, 224)');
  });

  it('lets the consumer expand the host', async () => {
    const icon = createIcon({ name: 'photo.png', mimeType: 'image/png' });
    icon.style.inlineSize = '8rem';
    icon.style.blockSize = '8rem';
    await icon.updateComplete;

    const base = icon.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    const rect = base?.getBoundingClientRect();
    expect(rect?.width).toBeGreaterThan(100);
    expect(rect?.height).toBeGreaterThan(100);
  });

  it('scales the extension badge with an externally expanded host', async () => {
    const icon = createIcon({
      file: file('data.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
    });
    await icon.updateComplete;

    const badge = icon.shadowRoot?.querySelector<HTMLElement>('[part~="extension"]');
    const before = badge ? parseFloat(getComputedStyle(badge).fontSize) : 0;

    icon.style.inlineSize = '8rem';
    icon.style.blockSize = '8rem';
    await icon.updateComplete;

    const after = badge ? parseFloat(getComputedStyle(badge).fontSize) : 0;
    expect(before).toBeGreaterThan(0);
    expect(after).toBeGreaterThan(before * 2);
  });

  it('applies the size scale', async () => {
    const icon = createIcon({ name: 'photo.png', size: 'sm' });
    await icon.updateComplete;
    const small = icon.shadowRoot?.querySelector<HTMLElement>('[part~="base"]')?.offsetWidth ?? 0;

    icon.size = 'lg';
    await icon.updateComplete;
    const large = icon.shadowRoot?.querySelector<HTMLElement>('[part~="base"]')?.offsetWidth ?? 0;

    expect(large).toBeGreaterThan(small);
  });

  it('mirrors the badge in RTL and supports forced colors without motion', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const icon = createIcon({
      file: file('data.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
    });
    await icon.updateComplete;

    const base = icon.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    const badge = icon.shadowRoot?.querySelector<HTMLElement>('[part~="extension"]');
    const baseRect = base?.getBoundingClientRect();
    const badgeRect = badge?.getBoundingClientRect();
    if (!baseRect || !badgeRect) throw new Error('Missing badge geometry');

    expect(icon.matches(':dir(rtl)')).toBe(true);
    expect(badge?.textContent).toBe('XLSX');
    expect(badgeRect.left).toBeLessThan(baseRect.left);
    expect(badgeRect.right).toBeLessThan(baseRect.left + baseRect.width * 0.6);
    expect(badgeRect.bottom).toBeGreaterThan(baseRect.bottom);
    expect(icon.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    const styles = fileIconStyles.cssText;
    expect(styles).toContain(':dir(rtl)');
    expect(styles).toContain('inset-inline-end');
    expect(styles).toContain('container-type: size');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).not.toContain('animation:');
    expect(styles).not.toContain('transition:');
    await expectAxeClean();
  });
});
