import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './panel.js';
import type { LmPanel } from './panel.js';

afterEach(() => {
  document.body.replaceChildren();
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
});
