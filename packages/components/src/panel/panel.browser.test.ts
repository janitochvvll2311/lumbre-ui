import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import { resetViewport, setViewport } from '@test-utils/viewport';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './panel.js';
import type { LmPanel } from './panel.js';
import { panelStyles } from './panel.styles.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('dir');
  resetViewport();
});

describe('lm-panel in the browser', () => {
  it('fits the header controls inside the header height token', async () => {
    const panel = document.createElement('lm-panel') as LmPanel;
    panel.heading = 'Standalone';
    panel.closable = true;
    panel.detachable = true;
    panel.collapsible = true;
    panel.innerHTML = '<p>Panel body</p>';
    document.body.append(panel);
    await panel.updateComplete;

    const header = panel.shadowRoot?.querySelector<HTMLElement>('[part~="header"]');
    const content = panel.shadowRoot?.querySelector<HTMLElement>('[part~="content"]');
    if (!header || !content) throw new Error('Missing header or content');

    const headerRect = header.getBoundingClientRect();
    expect(headerRect.height).toBeCloseTo(40, 0);
    expect(content.getBoundingClientRect().left).toBeCloseTo(headerRect.left, 0);
  });

  it('has no axe violations standalone and in tab mode', async () => {
    const main = document.createElement('main');
    main.innerHTML = `
      <lm-panel heading="Standalone" closable detachable collapsible>
        <p>Panel body</p>
      </lm-panel>
      <lm-panel panel-mode="tab" name="tab" selected labelled-by="tab-trigger">
        <p>Tab body</p>
      </lm-panel>
    `;
    document.body.append(main);
    const panels = [...main.querySelectorAll<LmPanel>('lm-panel')];
    await Promise.all(panels.map((panel) => panel.updateComplete));

    await expectAxeClean();
  });

  it('updates localized controls and supports RTL, mobile, collapsed and reduced/forced-colors states', async () => {
    document.documentElement.dir = 'rtl';
    setViewport('mobile');
    const panel = document.createElement('lm-panel') as LmPanel;
    panel.name = 'panel';
    panel.heading = 'Panel';
    panel.closable = true;
    panel.detachable = true;
    panel.collapsible = true;
    panel.innerHTML = '<p>Panel body</p>';
    const main = document.createElement('main');
    main.append(panel);
    document.body.append(main);
    await panel.updateComplete;

    expect(panel.shadowRoot?.querySelector('[part~="collapse"]')?.getAttribute('aria-label')).toBe(
      'Collapse',
    );
    await configureLumbreLocalization({ locale: 'es' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    await panel.updateComplete;

    expect(panel.shadowRoot?.querySelector('[part~="collapse"]')?.getAttribute('aria-label')).toBe(
      'Contraer',
    );
    expect(panel.shadowRoot?.querySelector('[part~="detach"]')?.getAttribute('aria-label')).toBe(
      'Desacoplar',
    );
    expect(panel.shadowRoot?.querySelector('[part~="close"]')?.getAttribute('aria-label')).toBe(
      'Cerrar',
    );
    expect(panel.matches(':dir(rtl)')).toBe(true);
    expect(panel.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth + 1);

    panel.collapsed = true;
    await panel.updateComplete;
    expect(
      panel.shadowRoot?.querySelector('[part~="collapse"]')?.getAttribute('aria-expanded'),
    ).toBe('false');
    expect(panel.shadowRoot?.querySelector('[part~="collapse"]')?.getAttribute('aria-label')).toBe(
      'Expandir',
    );
    expect(panel.shadowRoot?.querySelector('[part~="content"]')?.hasAttribute('hidden')).toBe(true);

    const styles = panelStyles.cssText;
    expect(styles).toContain('padding-inline');
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('CanvasText');
    expect(styles).toContain('Highlight');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
