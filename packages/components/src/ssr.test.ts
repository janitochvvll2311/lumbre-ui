// @vitest-environment node

import { beforeEach, describe, expect, it } from 'vitest';
import { html, type TemplateResult } from 'lit';
import { render } from '@lit-labs/ssr';
import { collectResultSync } from '@lit-labs/ssr/lib/render-result.js';
import { resetIdCounter } from '@lumbre-ui/core';

import './accordion/accordion.js';
import './alert/alert.js';
import './button/button.js';
import './badge/badge.js';
import './breadcrumb/breadcrumb.js';
import './calendar/calendar.js';
import './color-picker/color-picker.js';
import './color-swatch/color-swatch.js';
import './date-picker/date-picker.js';
import './date-range-picker/date-range-picker.js';
import './breadcrumb/breadcrumb-item.js';
import './card/card.js';
import './details/details.js';
import './checkbox/checkbox.js';
import './row/row.js';
import './dialog/dialog.js';
import './divider/divider.js';
import './dropzone/dropzone.js';
import './drawer/drawer.js';
import './empty-state/empty-state.js';
import './field/field.js';
import './file-icon/file-icon.js';
import './file-picker/file-picker.js';
import './file-preview/file-preview.js';
import './flag/flag.js';
import './form/form.js';
import './format-bytes/format-bytes.js';
import './format-date/format-date.js';
import './format-number/format-number.js';
import './format-phone/format-phone.js';
import './grid/grid.js';
import './icon/icon.js';
import './input/input.js';
import './list/list.js';
import './menu/menu.js';
import './menu/menu-item.js';
import './option/option.js';
import './phone-input/phone-input.js';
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
import './column/column.js';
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
import './time-list/time-list.js';
import './time-picker/time-picker.js';
import './timezone-list/timezone-list.js';
import './timezone-picker/timezone-picker.js';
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
    html`<lm-accordion><lm-details label="First" open>Body</lm-details></lm-accordion>`,
  ],
  ['lm-details', html`<lm-details label="Details" open>Body</lm-details>`],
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
  ['lm-calendar', html`<lm-calendar value="2026-12-09" locale="en-US"></lm-calendar>`],
  ['lm-color-swatch', html`<lm-color-swatch color="#112233" label="Brand blue"></lm-color-swatch>`],
  [
    'lm-color-picker',
    html`<lm-color-picker label="Brand color" name="brand" value="#112233"></lm-color-picker>`,
  ],
  [
    'lm-date-picker',
    html`<lm-date-picker label="Start date" name="start" value="2026-12-09"></lm-date-picker>`,
  ],
  [
    'lm-date-range-picker',
    html`<lm-date-range-picker
      label="Period"
      name="period"
      start="2026-12-01"
      end="2026-12-15"
    ></lm-date-range-picker>`,
  ],
  ['lm-row', html`<lm-row><span>A</span></lm-row>`],
  ['lm-divider', html`<lm-divider></lm-divider>`],
  ['lm-dropzone', html`<lm-dropzone label="Uploads">Drop here</lm-dropzone>`],
  [
    'lm-dialog',
    html`<lm-dialog label="Confirm"
      ><p>Body</p>
      <button slot="footer">OK</button></lm-dialog
    >`,
  ],
  ['lm-drawer', html`<lm-drawer label="Filters" placement="end"><p>Body</p></lm-drawer>`],
  ['lm-empty-state', html`<lm-empty-state heading="Nothing here"></lm-empty-state>`],
  ['lm-field', html`<lm-field label="Name"><input /></lm-field>`],
  [
    'lm-file-picker',
    html`<lm-file-picker
      label="Attachments"
      name="attachments"
      accept="image/*"
      multiple
    ></lm-file-picker>`,
  ],
  ['lm-file-icon', html`<lm-file-icon name="photo.png"></lm-file-icon>`],
  ['lm-file-preview', html`<lm-file-preview name="photo.png"></lm-file-preview>`],
  ['lm-flag', html`<lm-flag country="es" label="Spain"></lm-flag>`],
  ['lm-form', html`<lm-form><input name="name" /></lm-form>`],
  ['lm-format-bytes', html`<lm-format-bytes value="1536" display="long"></lm-format-bytes>`],
  [
    'lm-format-date',
    html`<lm-format-date date="2024-03-05T12:00:00Z" time-zone="UTC"></lm-format-date>`,
  ],
  ['lm-format-number', html`<lm-format-number value="1234.5" locale="en-US"></lm-format-number>`],
  ['lm-format-phone', html`<lm-format-phone value="+34 600 123 456"></lm-format-phone>`],
  ['lm-alert', html`<lm-alert tone="success" heading="Saved">Changes saved.</lm-alert>`],
  ['lm-grid', html`<lm-grid><span>A</span></lm-grid>`],
  ['lm-icon', html`<lm-icon name="check"></lm-icon>`],
  ['lm-input', html`<lm-input label="Name" name="name"></lm-input>`],
  [
    'lm-list',
    html`<lm-list selection-mode="single"
      ><lm-option value="a">A</lm-option><lm-option value="b">B</lm-option></lm-list
    >`,
  ],
  [
    'lm-menu',
    html`<lm-menu
      ><button slot="trigger">Menu</button><lm-menu-item>Profile</lm-menu-item></lm-menu
    >`,
  ],
  ['lm-option', html`<lm-option value="a" label="A"></lm-option>`],
  ['lm-phone-input', html`<lm-phone-input label="Phone" country="ES"></lm-phone-input>`],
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
  ['lm-column', html`<lm-column><span>A</span></lm-column>`],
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
  ['lm-time-list', html`<lm-time-list value="09:30" locale="en-US"></lm-time-list>`],
  [
    'lm-time-picker',
    html`<lm-time-picker label="Start time" name="start" value="09:30"></lm-time-picker>`,
  ],
  [
    'lm-timezone-list',
    html`<lm-timezone-list value="Europe/Madrid" locale="en-US"></lm-timezone-list>`,
  ],
  [
    'lm-timezone-picker',
    html`<lm-timezone-picker
      label="Time zone"
      name="zone"
      value="Europe/Madrid"
    ></lm-timezone-picker>`,
  ],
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
  beforeEach(() => {
    resetIdCounter();
  });

  it.each(cases)('renders %s with declarative shadow DOM', (tag, template) => {
    const output = collectResultSync(render(template));

    expect(output).toContain(`<${tag}`);
    expect(output).toContain('shadowrootmode="open"');
    expect(output).not.toContain('undefined');
  });

  it.each(cases)('renders %s deterministically', (_tag, template) => {
    resetIdCounter();
    const first = collectResultSync(render(template));
    resetIdCounter();
    const second = collectResultSync(render(template));

    expect(second).toBe(first);
  });

  it('keeps the inherited viewport in the initial markup', () => {
    const output = collectResultSync(
      render(
        html`<main data-viewport="mobile" data-viewport-mode="mobile">
          <lm-button>Save</lm-button>
        </main>`,
      ),
    );

    expect(output).toContain('data-viewport="mobile"');
    expect(output).toContain('data-viewport-mode="mobile"');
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

  it('renders the date trigger and keeps the calendar client-only', () => {
    const output = collectResultSync(
      render(
        html`<lm-date-picker
          label="Start date"
          name="start"
          value="2026-12-09"
          locale="en-US"
        ></lm-date-picker>`,
      ),
    );

    expect(output).toContain('aria-haspopup="dialog"');
    expect(output).toContain('aria-expanded="false"');
    expect(output).toContain('2026');
    expect(output).not.toContain('role="grid"');
  });

  it('renders the time trigger and keeps the columns client-only', () => {
    const output = collectResultSync(
      render(
        html`<lm-time-picker
          label="Start time"
          name="start"
          value="09:30"
          locale="en-US"
        ></lm-time-picker>`,
      ),
    );

    expect(output).toContain('aria-haspopup="dialog"');
    expect(output).toContain('aria-expanded="false"');
    expect(output).toContain('9:30');
    expect(output).not.toContain('role="listbox"');
  });

  it('renders the color trigger and keeps the controls client-only', () => {
    const output = collectResultSync(
      render(
        html`<lm-color-picker
          label="Brand color"
          name="brand"
          value="#112233"
          locale="en-US"
        ></lm-color-picker>`,
      ),
    );

    expect(output).toContain('aria-haspopup="dialog"');
    expect(output).toContain('aria-expanded="false"');
    expect(output).toContain('#112233');
    expect(output).not.toContain('role="slider"');
  });

  it('renders the timezone trigger and keeps the list client-only', () => {
    const output = collectResultSync(
      render(
        html`<lm-timezone-picker
          label="Time zone"
          name="zone"
          value="Europe/Madrid"
          offset-at="2026-07-15T12:00:00Z"
          locale="en-US"
        ></lm-timezone-picker>`,
      ),
    );

    expect(output).toContain('aria-haspopup="dialog"');
    expect(output).toContain('aria-expanded="false"');
    expect(output).toContain('Europe / Madrid');
    expect(output).not.toContain('role="listbox"');
  });

  it('renders a static dropzone region without drag state', () => {
    const output = collectResultSync(
      render(html`<lm-dropzone label="Uploads">Drop here</lm-dropzone>`),
    );

    expect(output).toContain('role="group"');
    expect(output).toContain('aria-label="Uploads"');
  });

  it('does not touch browser globals while rendering', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');

    expect(() => collectResultSync(render(html`<lm-input label="Name"></lm-input>`))).not.toThrow();
  });
});
