// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { html, type TemplateResult } from 'lit';
import { render } from '@lit-labs/ssr';
import { collectResultSync } from '@lit-labs/ssr/lib/render-result.js';

import './accordion/accordion.js';
import './accordion/accordion-item.js';
import './alert/alert.js';
import './button/button.js';
import './badge/badge.js';
import './breadcrumb/breadcrumb.js';
import './breadcrumb/breadcrumb-item.js';
import './card/card.js';
import './checkbox/checkbox.js';
import './cluster/cluster.js';
import './combobox/combobox.js';
import './command-palette/command-palette.js';
import './command-palette/command-item.js';
import './dialog/dialog.js';
import './divider/divider.js';
import './drawer/drawer.js';
import './dropdown/dropdown.js';
import './empty-state/empty-state.js';
import './field/field.js';
import './form/form.js';
import './format-bytes/format-bytes.js';
import './format-date/format-date.js';
import './format-number/format-number.js';
import './grid/grid.js';
import './icon/icon.js';
import './input/input.js';
import './list/list.js';
import './list/list-item.js';
import './menu/menu.js';
import './menu/menu-item.js';
import './option/option.js';
import './page-grid/page-grid.js';
import './pagination/pagination.js';
import './radio/radio.js';
import './radio-group/radio-group.js';
import './relative-time/relative-time.js';
import './scrollbar/scrollbar.js';
import './select/select.js';
import './skeleton/skeleton.js';
import './slider/slider.js';
import './spinner/spinner.js';
import './stack/stack.js';
import './switch/switch.js';
import './table/table.js';
import './tabs/tabs.js';
import './tabs/tab.js';
import './panel/panel.js';
import './panel-zone/panel-zone.js';
import './panel-group/panel-group.js';
import './popover/popover.js';
import './progress/progress.js';
import './textarea/textarea.js';
import './toast/toast.js';
import './tooltip/tooltip.js';
import './tree/tree.js';
import './tree/tree-item.js';
import './window/window.js';

const cases: Array<[tag: string, template: TemplateResult]> = [
  ['lm-button', html`<lm-button>Save</lm-button>`],
  ['lm-badge', html`<lm-badge tone="success">Active</lm-badge>`],
  [
    'lm-accordion',
    html`<lm-accordion
      ><lm-accordion-item label="First" open>Body</lm-accordion-item></lm-accordion
    >`,
  ],
  [
    'lm-card',
    html`<lm-card
      ><span slot="header">Account</span>
      <p>Body</p></lm-card
    >`,
  ],
  ['lm-checkbox', html`<lm-checkbox>Accept</lm-checkbox>`],
  [
    'lm-breadcrumb',
    html`<lm-breadcrumb
      ><lm-breadcrumb-item href="/">Home</lm-breadcrumb-item
      ><lm-breadcrumb-item current>Data</lm-breadcrumb-item></lm-breadcrumb
    >`,
  ],
  ['lm-cluster', html`<lm-cluster><span>A</span></lm-cluster>`],
  [
    'lm-combobox',
    html`<lm-combobox label="Country"
      ><option value="es">Spain</option>
      <option value="fr">France</option></lm-combobox
    >`,
  ],
  [
    'lm-command-palette',
    html`<lm-command-palette label="Commands"
      ><lm-command-item value="home" label="Go home"></lm-command-item
    ></lm-command-palette>`,
  ],
  ['lm-command-item', html`<lm-command-item value="home" label="Go home"></lm-command-item>`],
  ['lm-divider', html`<lm-divider></lm-divider>`],
  [
    'lm-dialog',
    html`<lm-dialog label="Confirm"
      ><p>Body</p>
      <button slot="footer">OK</button></lm-dialog
    >`,
  ],
  ['lm-drawer', html`<lm-drawer label="Filters" placement="end"><p>Body</p></lm-drawer>`],
  [
    'lm-dropdown',
    html`<lm-dropdown
      ><button slot="trigger">Actions</button><lm-option value="edit">Edit</lm-option></lm-dropdown
    >`,
  ],
  ['lm-empty-state', html`<lm-empty-state heading="Nothing here"></lm-empty-state>`],
  ['lm-field', html`<lm-field label="Name"><input /></lm-field>`],
  ['lm-form', html`<lm-form><input name="name" /></lm-form>`],
  ['lm-format-bytes', html`<lm-format-bytes value="1536" display="long"></lm-format-bytes>`],
  [
    'lm-format-date',
    html`<lm-format-date date="2024-03-05T12:00:00Z" time-zone="UTC"></lm-format-date>`,
  ],
  ['lm-format-number', html`<lm-format-number value="1234.5" locale="en-US"></lm-format-number>`],
  ['lm-alert', html`<lm-alert tone="success" heading="Saved">Changes saved.</lm-alert>`],
  ['lm-grid', html`<lm-grid><span>A</span></lm-grid>`],
  ['lm-icon', html`<lm-icon name="check"></lm-icon>`],
  ['lm-input', html`<lm-input label="Name" name="name"></lm-input>`],
  [
    'lm-list',
    html`<lm-list selection-mode="single"
      ><lm-list-item value="a">A</lm-list-item><lm-list-item value="b">B</lm-list-item></lm-list
    >`,
  ],
  [
    'lm-menu',
    html`<lm-menu
      ><button slot="trigger">Menu</button><lm-menu-item>Profile</lm-menu-item></lm-menu
    >`,
  ],
  ['lm-option', html`<lm-option value="a" label="A"></lm-option>`],
  ['lm-page-grid', html`<lm-page-grid><div>A</div></lm-page-grid>`],
  ['lm-panel', html`<lm-panel heading="Inspector" closable><p>Body</p></lm-panel>`],
  [
    'lm-panel-zone',
    html`<lm-panel-zone name="zone" label="Panels"
      ><lm-panel name="one" heading="One">Body</lm-panel></lm-panel-zone
    >`,
  ],
  [
    'lm-panel-group',
    html`<lm-panel-group
      ><lm-panel-zone name="zone" label="Panels"
        ><lm-panel name="one" heading="One">Body</lm-panel></lm-panel-zone
      ></lm-panel-group
    >`,
  ],
  ['lm-progress', html`<lm-progress label="Upload" value="40"></lm-progress>`],
  [
    'lm-popover',
    html`<lm-popover
      ><button slot="trigger">Filters</button>
      <div>Content</div></lm-popover
    >`,
  ],
  ['lm-pagination', html`<lm-pagination total="12" page="6"></lm-pagination>`],
  ['lm-radio', html`<lm-radio value="a">A</lm-radio>`],
  [
    'lm-radio-group',
    html`<lm-radio-group label="Plan"
      ><lm-radio value="a">A</lm-radio><lm-radio value="b">B</lm-radio></lm-radio-group
    >`,
  ],
  ['lm-relative-time', html`<lm-relative-time date="2024-01-01T00:00:00Z"></lm-relative-time>`],
  ['lm-scrollbar', html`<lm-scrollbar label="Log"><p>Entry</p></lm-scrollbar>`],
  [
    'lm-select',
    html`<lm-select label="Plan" name="plan"
      ><option value="a">A</option>
      <option value="b">B</option></lm-select
    >`,
  ],
  ['lm-skeleton', html`<lm-skeleton animated lines="3"></lm-skeleton>`],
  ['lm-slider', html`<lm-slider label="Volume" value="40"></lm-slider>`],
  ['lm-spinner', html`<lm-spinner></lm-spinner>`],
  ['lm-stack', html`<lm-stack><span>A</span></lm-stack>`],
  ['lm-switch', html`<lm-switch>Notify</lm-switch>`],
  [
    'lm-table',
    html`<lm-table
      .columns=${[
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
      ]}
      .rows=${[{ name: 'Ada', role: 'Engineer' }]}
    ></lm-table>`,
  ],
  [
    'lm-tabs',
    html`<lm-tabs selected="one"
      ><lm-tab name="one">One</lm-tab><lm-panel slot="panel" name="one">First</lm-panel
      ><lm-tab name="two">Two</lm-tab></lm-tabs
    >`,
  ],
  ['lm-textarea', html`<lm-textarea label="Note" name="note"></lm-textarea>`],
  ['lm-toast', html`<lm-toast label="Notifications"></lm-toast>`],
  ['lm-tooltip', html`<lm-tooltip content="Helpful text"><button>Trigger</button></lm-tooltip>`],
  [
    'lm-tree',
    html`<lm-tree label="Files">
      <lm-tree-item value="src" label="src" expanded
        ><lm-tree-item value="index" label="index.ts"></lm-tree-item
      ></lm-tree-item>
    </lm-tree>`,
  ],
  ['lm-window', html`<lm-window open heading="Inspector"><p>Body</p></lm-window>`],
];

describe('SSR smoke test', () => {
  it.each(cases)('renders %s with declarative shadow DOM', (tag, template) => {
    const output = collectResultSync(render(template));

    expect(output).toContain(`<${tag}`);
    expect(output).toContain('shadowrootmode="open"');
    expect(output).not.toContain('undefined');
  });

  it('renders the select trigger and keeps the surface client-only', () => {
    const output = collectResultSync(
      render(
        html`<lm-select label="Plan" name="plan" value="a"
          ><option value="a">A</option></lm-select
        >`,
      ),
    );

    expect(output).toContain('role="combobox"');
    expect(output).toContain('aria-expanded="false"');
    const text = output.replace(/<!--[\s\S]*?-->/g, '');
    expect(text).toMatch(/value-fallback[^>]*>\s*a\s*</);
    expect(output).not.toContain('Select an option');
    expect(output).not.toContain('role="listbox"');
  });

  it('does not touch browser globals while rendering', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');

    expect(() => collectResultSync(render(html`<lm-input label="Name"></lm-input>`))).not.toThrow();
  });
});
