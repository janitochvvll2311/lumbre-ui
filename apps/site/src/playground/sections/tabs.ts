// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/panel';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/tabs';
import type { LmPanel, LmSelect, LmTab, LmTabs } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="tabs">
      <h2>Tabs</h2>
      <lm-tabs selected="account">
        <lm-tab name="account">Account</lm-tab>
        <lm-tab name="security">Security</lm-tab>
        <lm-tab name="billing" disabled>Billing</lm-tab>
        <lm-tab name="reports">Reports</lm-tab>
        <lm-panel slot="panel" name="account">
          <p>Signed in as Ada Lovelace.</p>
        </lm-panel>
        <lm-panel slot="panel" name="security">
          <p>Two-factor authentication is enabled.</p>
        </lm-panel>
        <lm-panel slot="panel" name="billing">
          <p>Billing is unavailable.</p>
        </lm-panel>
        <lm-panel slot="panel" name="reports" lazy>
          <template>
            <p>Reports content is created only when you open this tab.</p>
          </template>
        </lm-panel>
      </lm-tabs>
    </section>

    <section class="section" data-page="tabs">
      <h2>Lazy tabs</h2>
      <lm-tabs selected="summary">
        <lm-tab name="summary">Summary</lm-tab>
        <lm-tab name="details">Details</lm-tab>
        <lm-panel slot="panel" name="summary">
          <p>This panel is rendered immediately.</p>
        </lm-panel>
        <lm-panel slot="panel" name="details" lazy>
          <template>
            <p>This content was inert until you opened the Details tab.</p>
            <p>It is cloned once and stays mounted while the tabs live.</p>
          </template>
        </lm-panel>
      </lm-tabs>
      <p class="muted">
        The lazy panel keeps its template out of the DOM until the first activation.
      </p>
    </section>

    <section class="section" data-page="tabs">
      <h2>Dynamic tabs</h2>
      <div class="row">
        <lm-button id="add-dynamic-tab">Add tab</lm-button>
        <lm-button id="remove-dynamic-tab" variant="outline">Remove selected</lm-button>
        <lm-button id="move-tab-left" variant="ghost">Move left</lm-button>
        <lm-button id="move-tab-right" variant="ghost">Move right</lm-button>
      </div>
      <lm-tabs id="dynamic-tabs" selected="dynamic-1" reorderable>
        <lm-tab name="dynamic-1" closable>Tab 1</lm-tab>
        <lm-panel slot="panel" name="dynamic-1"><p>Content for tab 1.</p></lm-panel>
        <lm-tab name="dynamic-2" closable>Tab 2</lm-tab>
        <lm-panel slot="panel" name="dynamic-2"><p>Content for tab 2.</p></lm-panel>
      </lm-tabs>
      <p class="muted">
        Close with the × or Delete; drag a tab, or use Alt+Left/Right, to reorder.
      </p>
    </section>

    <section class="section" data-page="tabs">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="tabs-selected" label="Selected" value="account">
          <option value="account">Account</option>
          <option value="security">Security</option>
          <option value="billing">Billing</option>
        </lm-select>
        <lm-select id="tabs-reorderable" label="Reorderable" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="tabs-label" label="Tablist name" value="Account settings">
          <option value="Account settings">Account settings</option>
          <option value="Settings">Settings</option>
        </lm-select>
        <lm-select id="tabs-disabled" label="Disabled tab" value="billing">
          <option value="">None</option>
          <option value="billing">Billing</option>
        </lm-select>
        <lm-select id="tabs-closable" label="Closable tab" value="">
          <option value="">None</option>
          <option value="security">Security</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-tabs id="tabs-demo" selected="account" label="Account settings">
          <lm-tab name="account">Account</lm-tab>
          <lm-tab id="tab-security" name="security">Security</lm-tab>
          <lm-tab id="tab-billing" name="billing" disabled>Billing</lm-tab>
          <lm-panel slot="panel" name="account"><p>Signed in as Ada.</p></lm-panel>
          <lm-panel slot="panel" name="security"><p>Two-factor authentication is enabled.</p></lm-panel>
          <lm-panel slot="panel" name="billing"><p>Billing is unavailable.</p></lm-panel>
        </lm-tabs>
      </div>
      <p id="tabs-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const tabsConfigDemo = document.querySelector<LmTabs>('#tabs-demo');
  const tabsSecurity = document.querySelector<LmTab>('#tab-security');
  const tabsBilling = document.querySelector<LmTab>('#tab-billing');
  const tabsSelected = document.querySelector<LmSelect>('#tabs-selected');
  const tabsReorderable = document.querySelector<LmSelect>('#tabs-reorderable');
  const tabsLabel = document.querySelector<LmSelect>('#tabs-label');
  const tabsDisabled = document.querySelector<LmSelect>('#tabs-disabled');
  const tabsClosable = document.querySelector<LmSelect>('#tabs-closable');
  const tabsConfigStatus = document.querySelector<HTMLElement>('#tabs-status');

  function updateTabsDemo(): void {
    if (!tabsConfigDemo) return;
    tabsConfigDemo.reorderable = tabsReorderable?.value === 'yes';
    tabsConfigDemo.label = tabsLabel?.value || 'Account settings';
    if (tabsSecurity) tabsSecurity.closable = tabsClosable?.value === 'security';
    tabsConfigDemo.select(tabsSelected?.value || 'account');
    if (tabsBilling) tabsBilling.disabled = tabsDisabled?.value === 'billing';
    if (tabsSecurity) tabsSecurity.disabled = tabsDisabled?.value === 'security';
    if (tabsConfigStatus) {
      tabsConfigStatus.textContent = `${tabsConfigDemo.selected} · ${
        tabsConfigDemo.reorderable ? 'reorderable' : 'fixed'
      } · ${tabsConfigDemo.label} · disabled ${tabsDisabled?.value || 'none'} · closable ${
        tabsClosable?.value || 'none'
      }`;
    }
  }

  for (const select of [tabsSelected, tabsReorderable, tabsLabel, tabsDisabled, tabsClosable]) {
    select?.addEventListener('lm-change', updateTabsDemo);
  }
  updateTabsDemo();

  tabsConfigDemo?.addEventListener('lm-change', (event) => {
    if (tabsConfigStatus) {
      tabsConfigStatus.textContent = `selected: ${(event as CustomEvent<{ name: string }>).detail.name}`;
    }
  });

  const dynamicTabs = document.querySelector<LmTabs>('#dynamic-tabs');
  let dynamicTabCount = 2;

  document.querySelector('#add-dynamic-tab')?.addEventListener('click', () => {
    if (!dynamicTabs) return;
    const index = ++dynamicTabCount;
    const name = `dynamic-${index}`;
    const tab = document.createElement('lm-tab') as LmTab;
    tab.name = name;
    tab.closable = true;
    tab.textContent = `Tab ${index}`;
    const panel = document.createElement('lm-panel') as LmPanel;
    panel.slot = 'panel';
    panel.name = name;
    panel.textContent = `Content for tab ${index}.`;
    dynamicTabs.append(tab, panel);
    dynamicTabs.select(name);
  });

  document.querySelector('#remove-dynamic-tab')?.addEventListener('click', () => {
    if (!dynamicTabs || dynamicTabs.tabs.length <= 1) return;
    const selected = dynamicTabs.selected;
    dynamicTabs.tabs.find((tab) => tab.name === selected)?.remove();
    dynamicTabs.panels.find((panel) => panel.name === selected)?.remove();
  });

  dynamicTabs?.addEventListener('lm-close', (event) => {
    if (!dynamicTabs || dynamicTabs.tabs.length <= 1) return;
    const name = (event as CustomEvent<{ name: string }>).detail.name;
    const index = dynamicTabs.tabs.findIndex((tab) => tab.name === name);
    if (index < 0) return;
    const wasSelected = dynamicTabs.selected === name;

    dynamicTabs.tabs[index]?.remove();
    dynamicTabs.panels.find((panel) => panel.name === name)?.remove();

    if (wasSelected) {
      const next = dynamicTabs.tabs[Math.min(index, dynamicTabs.tabs.length - 1)];
      if (next) {
        dynamicTabs.select(next.name);
        next.focus();
      }
    }
  });

  function moveSelectedTab(direction: -1 | 1): void {
    if (!dynamicTabs) return;
    const tabs = dynamicTabs.tabs;
    const index = tabs.findIndex((tab) => tab.name === dynamicTabs.selected);
    const target = tabs[index + direction];
    if (index < 0 || !target) return;
    if (direction < 0) dynamicTabs.insertBefore(tabs[index]!, target);
    else dynamicTabs.insertBefore(tabs[index]!, target.nextSibling);
  }

  document.querySelector('#move-tab-left')?.addEventListener('click', () => moveSelectedTab(-1));
  document.querySelector('#move-tab-right')?.addEventListener('click', () => moveSelectedTab(1));
}
