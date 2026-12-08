import { afterEach, describe, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../panel/panel.js';
import './panel-zone.js';
import type { LmPanel } from '../panel/panel.js';
import type { LmPanelZone } from './panel-zone.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-panel-zone in the browser', () => {
  it('has no axe violations in tabs and stack layouts', async () => {
    const main = document.createElement('main');
    main.innerHTML = `
      <lm-panel-zone name="tabs" label="Tabs zone" style="block-size: 12rem">
        <lm-panel name="one" heading="One" closable><p>One</p></lm-panel>
        <lm-panel name="two" heading="Two"><p>Two</p></lm-panel>
      </lm-panel-zone>
      <lm-panel-zone name="stack" label="Stack zone" layout="stack" style="block-size: 12rem">
        <lm-panel name="three" heading="Three" collapsible><p>Three</p></lm-panel>
      </lm-panel-zone>
    `;
    document.body.append(main);
    const zones = [...main.querySelectorAll<LmPanelZone>('lm-panel-zone')];
    const panels = [...main.querySelectorAll<LmPanel>('lm-panel')];
    await Promise.all([...zones, ...panels].map((element) => element.updateComplete));

    await expectAxeClean();
  });
});
