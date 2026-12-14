// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/accordion';
import '@lumbre-ui/components/badge';
import '@lumbre-ui/components/icon';
import '@lumbre-ui/components/panel';
import '@lumbre-ui/components/panel-group';
import '@lumbre-ui/components/panel-zone';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/tabs';
import type { LmPanel, LmPanelGroup, LmPanelZone, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="panels">
      <h2>Panel</h2>
      <lm-panel heading="Inspector" closable detachable collapsible>
        <lm-icon slot="icon" name="search"></lm-icon>
        <p>Standalone panel with composable header actions.</p>
      </lm-panel>
    </section>

    <section class="section" data-page="panels">
      <h2>Panel zone</h2>
      <lm-panel-zone name="demo-zone" label="Explorer" style="block-size: 12rem">
        <span slot="heading" class="zone-heading">
          <lm-icon name="search"></lm-icon>
          <span>Explorer</span>
          <lm-badge tone="primary" pill>3</lm-badge>
        </span>
        <lm-panel name="properties" heading="Properties" closable>
          <p>Properties content.</p>
        </lm-panel>
        <lm-panel name="styles" heading="Styles">
          <p>Styles content.</p>
        </lm-panel>
        <lm-panel name="history" heading="History">
          <p>History content.</p>
        </lm-panel>
      </lm-panel-zone>
      <lm-panel-zone
        name="empty-zone"
        label="Empty zone"
        style="block-size: 8rem; margin-block-start: var(--lm-space-3)"
      ></lm-panel-zone>
      <p class="muted">
        An empty fixed zone keeps its title and shows an indicator in the panel area.
      </p>
    </section>

    <section class="section" data-page="panels">
      <h2>Hybrid stack + tabs</h2>
      <p class="muted">
        Drag a tab into another section or the editor to relocate it. Drop it outside every zone
        to open it in a floating window, then drag the window over a zone to dock it again.
      </p>
      <lm-panel-group id="hybrid-group" relocatable reorderable style="block-size: 24rem">
        <lm-panel-group layout="stack" size="34">
          <lm-panel-zone name="hybrid-explorer" label="Explorer" collapsible>
            <lm-panel name="hybrid-files" heading="Files" icon="book-open" closable>
              <p>Files, recent locations and open editors.</p>
            </lm-panel>
            <lm-panel name="hybrid-recent" heading="Recent" icon="search">
              <p>Recently opened files across the workspace.</p>
            </lm-panel>
          </lm-panel-zone>
          <lm-panel-zone name="hybrid-outline" label="Outline" collapsible>
            <lm-panel name="hybrid-symbols" heading="Symbols" icon="info">
              <p>Symbols for the active editor.</p>
            </lm-panel>
          </lm-panel-zone>
          <lm-panel-zone name="hybrid-terminal" label="Terminal" collapsible collapsed>
            <lm-panel name="hybrid-shell" heading="Shell" icon="terminal">
              <p>Collapsed section with its tab strip still visible.</p>
            </lm-panel>
          </lm-panel-zone>
        </lm-panel-group>
        <lm-panel-zone name="hybrid-editor" label="Editor" size="66">
          <lm-panel name="hybrid-index" heading="index.ts" icon="book-open" closable>
            <p>The editor is a regular tab zone next to a stack of tabbed sections.</p>
          </lm-panel>
          <lm-panel name="hybrid-readme" heading="README.md" icon="info">
            <p>Move a tab here, back to a section, or outside the layout to detach it.</p>
          </lm-panel>
        </lm-panel-zone>
      </lm-panel-group>
    </section>

    <section class="section" data-page="panels">
      <h2>Resizable stack + accordion</h2>
      <p class="muted">
        Each side is a stack group. The outer divider resizes the groups and each group resizes its
        own sections. Tabs stay available inside every section.
      </p>
      <lm-panel-group style="block-size: 20rem">
        <lm-panel-group layout="stack">
          <lm-panel-zone name="stack-inspector" label="Inspector" collapsible>
            <lm-panel name="stack-files" heading="Files" icon="book-open">
              <p>Open files and recent locations.</p>
            </lm-panel>
            <lm-panel name="stack-settings" heading="Settings" icon="palette">
              <p>Workspace preferences and theme overrides.</p>
            </lm-panel>
          </lm-panel-zone>
          <lm-panel-zone name="stack-outline" label="Outline" collapsible>
            <lm-panel name="stack-symbols" heading="Symbols" icon="info">
              <p>Symbols for the active editor.</p>
            </lm-panel>
          </lm-panel-zone>
        </lm-panel-group>
        <lm-panel-group layout="stack">
          <lm-panel-zone name="stack-reference" label="Reference" collapsible>
            <lm-panel name="stack-shortcuts" heading="Shortcuts" icon="info">
              <lm-accordion>
                <lm-details label="Navigate stack sections">
                  <p>Arrow Up and Arrow Down move focus between section controls.</p>
                </lm-details>
                <lm-details label="Resize while expanded">
                  <p>The divider stays available and the expanded content scrolls inside its zone.</p>
                </lm-details>
              </lm-accordion>
            </lm-panel>
            <lm-panel name="stack-about" heading="About" icon="search">
              <p>Compose stack sections with any disclosure or arbitrary content.</p>
            </lm-panel>
          </lm-panel-zone>
        </lm-panel-group>
      </lm-panel-group>
    </section>

    <section class="section" data-page="panels">
      <h2>Panel group</h2>
      <lm-panel-group relocatable style="block-size: 16rem">
        <lm-panel-group orientation="vertical" auto-created>
          <lm-panel-zone name="top-left" auto-created label="Top left">
            <lm-panel name="a" heading="Top left"><p>Panel A</p></lm-panel>
          </lm-panel-zone>
          <lm-panel-zone name="bottom-left" auto-created label="Bottom left">
            <lm-panel name="b" heading="Bottom left"><p>Panel B</p></lm-panel>
          </lm-panel-zone>
        </lm-panel-group>
        <lm-panel-group orientation="vertical" auto-created>
          <lm-panel-zone name="top-right" auto-created label="Top right">
            <lm-panel name="c" heading="Top right"><p>Panel C</p></lm-panel>
          </lm-panel-zone>
          <lm-panel-zone name="bottom-right" auto-created label="Bottom right">
            <lm-panel name="d" heading="Bottom right"><p>Panel D</p></lm-panel>
          </lm-panel-zone>
        </lm-panel-group>
      </lm-panel-group>
    </section>

    <section class="section" data-page="panels">
      <h2>Rich tab content</h2>
      <lm-tabs selected="inbox">
        <lm-tab name="inbox">
          <lm-icon name="check"></lm-icon>
          <span>Inbox</span>
          <lm-badge tone="primary" pill>4</lm-badge>
        </lm-tab>
        <lm-tab name="team">
          <span class="avatar">A</span>
          <span>Team</span>
        </lm-tab>
        <lm-tab name="close">Archive</lm-tab>
        <lm-panel slot="panel" name="inbox"><p>Arbitrary content in the tab trigger.</p></lm-panel>
        <lm-panel slot="panel" name="team"><p>Icons, avatars, badges and text all fit.</p></lm-panel>
        <lm-panel slot="panel" name="close"><p>Nothing archived.</p></lm-panel>
      </lm-tabs>
    </section>

    <section class="section" data-page="panels">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="panel-group-orientation" label="Orientation" value="horizontal">
          <option value="horizontal">Horizontal</option>
          <option value="vertical">Vertical</option>
        </lm-select>
        <lm-select id="panel-group-modifier" label="Resize modifier" value="alt">
          <option value="alt">Alt</option>
          <option value="ctrl">Ctrl</option>
          <option value="shift">Shift</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="panel-selected" label="Selected panel" value="one">
          <option value="one">One</option>
          <option value="two">Two</option>
        </lm-select>
        <lm-select id="panel-flags" label="Panel controls" value="none">
          <option value="none">None</option>
          <option value="closable">Closable</option>
          <option value="detachable">Detachable</option>
          <option value="collapsible">Collapsible</option>
          <option value="relocatable">Relocatable</option>
        </lm-select>
        <lm-select id="panel-gap" label="Divider gap" value="8px">
          <option value="4px">4 px</option>
          <option value="8px">8 px</option>
          <option value="12px">12 px</option>
        </lm-select>
        <lm-select id="panel-size" label="Left zone size" value="50">
          <option value="30">30 %</option>
          <option value="50">50 %</option>
          <option value="70">70 %</option>
        </lm-select>
        <lm-select id="panel-relocatable" label="Group relocatable" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); block-size: 16rem">
        <lm-panel-group
          id="panel-group-demo"
          orientation="horizontal"
          resize-modifier="alt"
          style="--lm-panel-divider-size: 8px"
        >
          <lm-panel-zone id="panel-zone-demo" name="left" label="Explorer" selected="one">
            <lm-panel id="panel-one" name="one" heading="One"><p>First panel.</p></lm-panel>
            <lm-panel id="panel-two" name="two" heading="Two"><p>Second panel.</p></lm-panel>
          </lm-panel-zone>
          <lm-panel-zone name="right" label="Preview">
            <lm-panel name="preview" heading="Preview"><p>Preview panel.</p></lm-panel>
          </lm-panel-zone>
        </lm-panel-group>
      </div>
      <p id="panels-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const panelGroupDemo = document.querySelector<LmPanelGroup>('#panel-group-demo');
  const panelZoneDemo = document.querySelector<LmPanelZone>('#panel-zone-demo');
  const panelOne = document.querySelector<LmPanel>('#panel-one');
  const panelTwo = document.querySelector<LmPanel>('#panel-two');
  const panelGroupOrientation = document.querySelector<LmSelect>('#panel-group-orientation');
  const panelGroupModifier = document.querySelector<LmSelect>('#panel-group-modifier');
  const panelSelected = document.querySelector<LmSelect>('#panel-selected');
  const panelFlags = document.querySelector<LmSelect>('#panel-flags');
  const panelGap = document.querySelector<LmSelect>('#panel-gap');
  const panelSize = document.querySelector<LmSelect>('#panel-size');
  const panelRelocatable = document.querySelector<LmSelect>('#panel-relocatable');
  const panelsStatus = document.querySelector<HTMLElement>('#panels-status');

  function updatePanelsDemo(): void {
    if (!panelGroupDemo || !panelZoneDemo) return;
    panelGroupDemo.orientation = (panelGroupOrientation?.value ??
      'horizontal') as LmPanelGroup['orientation'];
    panelGroupDemo.resizeModifier = (panelGroupModifier?.value ??
      'alt') as LmPanelGroup['resizeModifier'];
    panelGroupDemo.relocatable = panelRelocatable?.value === 'yes';
    panelGroupDemo.style.setProperty('--lm-panel-divider-size', panelGap?.value || '8px');
    panelZoneDemo.size = Number(panelSize?.value || 50);
    panelZoneDemo.select(panelSelected?.value || 'one');
    for (const panel of [panelOne, panelTwo]) {
      if (!panel) continue;
      panel.closable = panelFlags?.value === 'closable';
      panel.detachable = panelFlags?.value === 'detachable';
      panel.collapsible = panelFlags?.value === 'collapsible';
      panel.relocatable = panelFlags?.value === 'relocatable';
    }
    if (panelsStatus) {
      panelsStatus.textContent = `${panelGroupDemo.orientation} group · modifier ${
        panelGroupDemo.resizeModifier
      } · ${panelZoneDemo.selected ? `selected ${panelZoneDemo.selected}` : 'no selection'} · ${panelFlags?.value || 'no panel controls'} · gap ${
        panelGap?.value || '8px'
      } · left size ${panelZoneDemo.size ?? 50}% · ${
        panelGroupDemo.relocatable ? 'relocatable' : 'fixed panels'
      }`;
    }
  }

  for (const select of [
    panelGroupOrientation,
    panelGroupModifier,
    panelSelected,
    panelFlags,
    panelGap,
    panelSize,
    panelRelocatable,
  ]) {
    select?.addEventListener('lm-change', updatePanelsDemo);
  }
  updatePanelsDemo();

  // Authored zones are user markup, so the library never removes them. The app
  // owns the layout: drop a zone as soon as it has no panels left.
  document.querySelector('#hybrid-group')?.addEventListener('lm-zone-panels-change', (event) => {
    const detail = (event as CustomEvent<{ count?: number }>).detail;
    if (detail?.count !== 0 || !(event.target instanceof Element)) return;
    event.target.remove();
  });
}
