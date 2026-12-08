import { afterEach, describe, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './panel.js';
import type { LmPanel } from './panel.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel in the browser', () => {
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
