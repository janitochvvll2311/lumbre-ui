import { ReorderGesture, resolveViewport, type ViewportMode } from '@lumbre-ui/core';
import type { CodeCompletionItem, CodeDiagnostic } from '@lumbre-ui/components/code-editor';
import type {
  LmAccordion,
  LmAlert,
  LmBadge,
  LmBreadcrumb,
  LmBreadcrumbItem,
  LmButton,
  LmCard,
  LmCheckbox,
  LmCode,
  LmCodeEditor,
  LmColorPicker,
  LmColumn,
  LmConsole,
  LmDatePicker,
  LmDateRangePicker,
  LmDetails,
  LmDialog,
  LmDivider,
  LmDrawer,
  LmDropzone,
  LmEditor,
  LmEmptyState,
  LmField,
  LmFileIcon,
  LmFilePicker,
  LmFilePreview,
  LmFlag,
  FilePreviewRenderer,
  LmChart,
  LmFormatBytes,
  LmFormatDate,
  LmFormatNumber,
  LmFormatPhone,
  LmForm,
  LmGrid,
  LmIcon,
  LmInput,
  LmKeyboard,
  LmList,
  LmMarkdown,
  LmMenu,
  LmMenuItem,
  LmOption,
  LmPageGrid,
  LmPagination,
  LmPhoneInput,
  LmProgress,
  LmRadioGroup,
  LmRelativeTime,
  LmPrompt,
  LmRow,
  LmScrollbar,
  LmSelect,
  LmSkeleton,
  LmSlider,
  LmSparkline,
  LmSpinner,
  LmSwitch,
  LmTab,
  LmPanel,
  LmPanelGroup,
  LmPanelZone,
  LmPopover,
  LmTable,
  LmTabs,
  LmTerminal,
  LmTextarea,
  LmTimePicker,
  LmTimeZonePicker,
  LmToast,
  LmTooltip,
  LmTree,
  LmTreeItem,
  LmWindow,
} from '@lumbre-ui/components';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/accordion';
import '@lumbre-ui/components/alert';
import '@lumbre-ui/components/badge';
import '@lumbre-ui/components/breadcrumb';
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/calendar';
import '@lumbre-ui/components/card';
import '@lumbre-ui/components/chart';
import '@lumbre-ui/components/sparkline';
import { registerChartRenderer } from '@lumbre-ui/components/chart';
import { allChartRenderers } from '@lumbre-ui/components/chart/renderers/all';
import '@lumbre-ui/components/checkbox';
import { registerCodeHighlighter } from '@lumbre-ui/components/code';
import { createSyntaxDiagnostics } from '@lumbre-ui/components/code-editor/diagnostics';
import { withDocumentSymbols } from '@lumbre-ui/components/code-editor/symbols';
import { allHighlighters } from '@lumbre-ui/components/code/highlighters/all';
import '@lumbre-ui/components/code';
import '@lumbre-ui/components/code-editor';
import '@lumbre-ui/components/color-picker';
import '@lumbre-ui/components/console';
import '@lumbre-ui/components/prompt';
import '@lumbre-ui/components/editor';
import '@lumbre-ui/components/color-swatch';
import '@lumbre-ui/components/date-picker';
import '@lumbre-ui/components/date-range-picker';
import '@lumbre-ui/components/row';
import '@lumbre-ui/components/dialog';
import '@lumbre-ui/components/divider';
import '@lumbre-ui/components/drawer';
import '@lumbre-ui/components/dropzone';
import '@lumbre-ui/components/empty-state';
import '@lumbre-ui/components/field';
import '@lumbre-ui/components/file-icon';
import '@lumbre-ui/components/file-picker';
import '@lumbre-ui/components/file-preview';
import '@lumbre-ui/components/flag';
import '@lumbre-ui/components/form';
import '@lumbre-ui/components/format-bytes';
import '@lumbre-ui/components/format-date';
import '@lumbre-ui/components/format-number';
import '@lumbre-ui/components/format-phone';
import '@lumbre-ui/components/grid';
import '@lumbre-ui/components/icon';
import '@lumbre-ui/components/input';
import '@lumbre-ui/components/keyboard';
import '@lumbre-ui/components/phone-input';
import '@lumbre-ui/components/list';
import '@lumbre-ui/components/markdown';
import '@lumbre-ui/components/menu';
import '@lumbre-ui/components/option';
import '@lumbre-ui/components/page-grid';
import '@lumbre-ui/components/pagination';
import '@lumbre-ui/components/panel';
import '@lumbre-ui/components/panel-group';
import '@lumbre-ui/components/panel-zone';
import '@lumbre-ui/components/popover';
import '@lumbre-ui/components/progress';
import '@lumbre-ui/components/radio-group';
import '@lumbre-ui/components/relative-time';
import '@lumbre-ui/components/scrollbar';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/skeleton';
import '@lumbre-ui/components/slider';
import '@lumbre-ui/components/spinner';
import '@lumbre-ui/components/column';
import '@lumbre-ui/components/switch';
import '@lumbre-ui/components/table';
import '@lumbre-ui/components/tabs';
import { createTerminalSimulator } from '@lumbre-ui/components/terminal';
import '@lumbre-ui/components/terminal';
import { xtermAdapter } from '@lumbre-ui/components/terminal/xterm';
import '@lumbre-ui/components/textarea';
import '@lumbre-ui/components/time-list';
import '@lumbre-ui/components/time-picker';
import '@lumbre-ui/components/timezone-list';
import '@lumbre-ui/components/timezone-picker';
import '@lumbre-ui/components/toast';
import '@lumbre-ui/components/tooltip';
import '@lumbre-ui/components/tree';
import '@lumbre-ui/components/window';
import './router-demo.js';
import { initShell, renderShell } from './shell.js';
import './styles.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app');

for (const highlighter of allHighlighters) {
  registerCodeHighlighter(highlighter);
}

for (const renderer of allChartRenderers) {
  registerChartRenderer(renderer);
}

const CODE_SAMPLES = {
  typescript: {
    name: 'main.ts',
    code: [
      'interface User {',
      '  name: string;',
      '  active?: boolean;',
      '}',
      '',
      'export function greet(user: User): string {',
      '  return `Hello ${user.name}`;',
      '}',
    ].join('\n'),
  },
  javascript: {
    name: 'app.js',
    code: [
      'const items = [1, 2, 3];',
      'const doubled = items.map((value) => value * 2);',
      '// Log the result',
      'console.log(doubled);',
    ].join('\n'),
  },
  jsx: {
    name: 'App.jsx',
    code: [
      'export function App({ items }) {',
      '  return (',
      '    <ul className="list">',
      '      {items.map((item) => <li key={item}>{item}</li>)}',
      '    </ul>',
      '  );',
      '}',
    ].join('\n'),
  },
  tsx: {
    name: 'App.tsx',
    code: [
      'interface Props {',
      '  name: string;',
      '}',
      '',
      'export function App({ name }: Props) {',
      '  return <h1 className="title">Hello {name}</h1>;',
      '}',
    ].join('\n'),
  },
  json: {
    name: 'package.json',
    code: ['{', '  "name": "lumbre-ui",', '  "private": true,', '  "version": "0.1.1"', '}'].join(
      '\n',
    ),
  },
  css: {
    name: 'styles.css',
    code: [
      ':root {',
      '  --accent: #4666e0;',
      '}',
      '',
      '.button:hover {',
      '  color: var(--accent);',
      '  padding: 0.5rem;',
      '}',
    ].join('\n'),
  },
  completion: {
    name: 'suggestions.ts',
    code: [
      '// Type "co" or press Ctrl/Cmd+Space to open suggestions.',
      '// Document symbols are listed before provider keywords.',
      'const counter = 0;',
      'const count = counter + 1;',
      '',
      'co',
    ].join('\n'),
  },
  broken: {
    name: 'broken.ts',
    code: [
      '// Diagnostics demo: the array and object are not closed.',
      'const settings = {',
      '  name: "Lumbre",',
      '  items: [1, 2, 3,',
    ].join('\n'),
  },
  embedded: {
    name: 'embedded.html',
    code: [
      '<main>',
      '  <style>a { color: red;</style>',
      '  <script>const value = (1;</script>',
      '</main>',
    ].join('\n'),
  },
  jsxBroken: {
    name: 'broken.jsx',
    code: ['export function View({ name }) {', '  return <div><span>{name}</div>;', '}'].join('\n'),
  },
  html: {
    name: 'index.html',
    code: [
      '<main class="page">',
      '  <h1>Lumbre UI</h1>',
      '  <p>Web components for the panel.</p>',
      '</main>',
    ].join('\n'),
  },
  lit: {
    name: 'greeting.lit',
    code: [
      'class Greeting extends LitElement {',
      '  static styles = css`',
      '    :host { display: block; }',
      '  `;',
      '',
      '  render() {',
      '    return html`<p>Hello ${this.name}</p>`;',
      '  }',
      '}',
    ].join('\n'),
  },
  shell: {
    name: 'deploy.sh',
    code: ['#!/bin/sh', 'NAME="lumbre"', 'if [ -n "$NAME" ]; then', '  echo $NAME', 'fi'].join(
      '\n',
    ),
  },
  sql: {
    name: 'query.sql',
    code: ['SELECT name, age', 'FROM users', 'WHERE active = true AND age > 21;'].join('\n'),
  },
  diff: {
    name: 'change.diff',
    code: ['@@ -1 +1 @@', '-const answer = 41;', '+const answer = 42;'].join('\n'),
  },
  python: {
    name: 'main.py',
    code: [
      '@dataclass',
      'class User:',
      '    name: str',
      '',
      '    def greet(self) -> str:',
      '        return f"Hello {self.name}"',
    ].join('\n'),
  },
  rust: {
    name: 'main.rs',
    code: [
      'fn main() {',
      '    let value: i32 = 42;',
      '    let text = r#"raw { value }"#;',
      '    println!("{text}: {value}");',
      '}',
    ].join('\n'),
  },
  yaml: {
    name: 'config.yaml',
    code: [
      'name: lumbre',
      'items:',
      '  - one',
      '  - two',
      'script: |',
      '  echo "hello"',
      'enabled: true',
    ].join('\n'),
  },
  markdown: {
    name: 'README.md',
    code: [
      '# Lumbre UI',
      '',
      'A **small** component library with `lm-code`.',
      '',
      '```ts',
      'const answer = 42;',
      '```',
    ].join('\n'),
  },
  graphql: {
    name: 'schema.graphql',
    code: ['query User($id: ID!) {', '  user(id: $id) {', '    name', '  }', '}'].join('\n'),
  },
  dockerfile: {
    name: 'Dockerfile',
    code: ['FROM node:20', 'WORKDIR /app', 'RUN echo $HOME', 'CMD ["node", "index.js"]'].join('\n'),
  },
  plaintext: {
    name: 'notes.txt',
    code: ['No highlighter is registered for this sample.', 'It stays readable as text.'].join(
      '\n',
    ),
  },
} as const;

const MARKDOWN_SAMPLES = {
  readme: [
    '# Lumbre UI',
    '',
    'A **safe** Markdown preview with *semantic* output.',
    '',
    '> The parser is built in and DOM-free.',
    '',
    '- Headings',
    '- Lists',
    '- Links and images',
    '',
    '3. Ordered lists',
    '4. Keep their start number',
    '',
    '[Documentation](https://example.com "Lumbre")',
  ].join('\n'),
  code: [
    '## Fenced code',
    '',
    '```ts',
    'export function greet(name: string): string {',
    '  return `Hello ${name}`;',
    '}',
    '```',
    '',
    'Inline `code` and a [link](https://example.com).',
  ].join('\n'),
  safety: [
    '## Safety',
    '',
    'Raw HTML stays text: <script>alert(1)</script>.',
    '',
    '[Unsafe link](javascript:alert(1))',
    '',
    '![Unsafe image](data:image/png;base64,aaaa)',
  ].join('\n'),
} as const;

const demos = `
    <section class="section" data-page="button">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="button-variant" label="Variant" value="solid">
          <option value="solid">Solid</option>
          <option value="outline">Outline</option>
          <option value="ghost">Ghost</option>
          <option value="plain">Plain</option>
        </lm-select>
        <lm-select id="button-tone" label="Tone" value="primary">
          <option value="neutral">Neutral</option>
          <option value="primary">Primary</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="button-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="button-state" label="State" value="normal">
          <option value="normal">Enabled</option>
          <option value="disabled">Disabled</option>
          <option value="loading">Loading</option>
        </lm-select>
        <lm-select id="button-type" label="Type" value="button">
          <option value="button">Button</option>
          <option value="submit">Submit</option>
          <option value="reset">Reset</option>
        </lm-select>
        <lm-select id="button-icon" label="Icon slot" value="none">
          <option value="none">None</option>
          <option value="start">icon-start</option>
          <option value="end">icon-end</option>
          <option value="both">Both slots</option>
        </lm-select>
        <lm-select id="button-label" label="Label" value="Save">
          <option value="Save">Save</option>
          <option value="Delete">Delete</option>
          <option value="Cancel">Cancel</option>
        </lm-select>
        <lm-select id="button-content" label="Content" value="text">
          <option value="text">Text label</option>
          <option value="icon-only">Icon only (aria-label)</option>
        </lm-select>
      </div>
      <form id="button-form" class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-button id="button-demo" name="intent" value="save">Save</lm-button>
        <input id="button-query" name="query" value="lumbre" aria-label="Query" />
      </form>
      <p id="button-status" class="muted">Click the button; switch type to submit or reset to test form behavior.</p>
    </section>

    <section class="section" data-page="button">
      <h2>Variants</h2>
      <div class="row">
        <lm-button>Solid</lm-button>
        <lm-button variant="outline">Outline</lm-button>
        <lm-button variant="ghost">Ghost</lm-button>
        <lm-button variant="plain">Plain</lm-button>
      </div>
    </section>

    <section class="section" data-page="button">
      <h2>Tones</h2>
      <div class="row">
        <lm-button tone="neutral">Neutral</lm-button>
        <lm-button tone="primary">Primary</lm-button>
        <lm-button tone="success">Success</lm-button>
        <lm-button tone="warning">Warning</lm-button>
        <lm-button tone="danger">Danger</lm-button>
      </div>
    </section>

    <section class="section" data-page="button">
      <h2>Sizes</h2>
      <div class="row">
        <lm-button size="sm">Small</lm-button>
        <lm-button size="md">Medium</lm-button>
        <lm-button size="lg">Large</lm-button>
      </div>
    </section>

    <section class="section" data-page="button">
      <h2>States</h2>
      <div class="row">
        <lm-button disabled>Disabled</lm-button>
        <lm-button loading>Loading</lm-button>
        <lm-button aria-label="Close" variant="outline">×</lm-button>
      </div>
    </section>

    <section class="section" data-page="field-form">
      <h2>Field &amp; form</h2>
      <lm-form class="fields">
        <lm-field label="Nickname" help-text="Visible to your team." required>
          <input name="nickname" placeholder="ada" aria-label="Nickname" />
        </lm-field>
        <lm-field label="Invalid example" invalid error-message="This value is not allowed.">
          <input name="invalid-field" value="blocked" aria-label="Invalid example" />
        </lm-field>
        <lm-input label="Email" name="form-email" type="email"></lm-input>
        <div class="row">
          <lm-button type="submit" size="sm">Submit</lm-button>
          <lm-button type="reset" variant="ghost" size="sm">Reset</lm-button>
        </div>
      </lm-form>
    </section>

    <section class="section" data-page="list">
      <h2>List</h2>
      <lm-list selection-mode="single" value="inbox" label="Folders">
        <lm-option value="inbox">
          <lm-icon slot="media" name="search"></lm-icon>
          <span slot="label">Inbox</span>
          <span slot="description">12 unread</span>
        </lm-option>
        <lm-option value="sent">
          <lm-icon slot="media" name="info"></lm-icon>
          <span slot="label">Sent</span>
        </lm-option>
        <lm-option value="archive" disabled>
          <lm-icon slot="media" name="close"></lm-icon>
          <span slot="label">Archive</span>
        </lm-option>
      </lm-list>
    </section>

    <section class="section" data-page="tree">
      <h2>Tree</h2>
      <lm-tree label="Project files">
        <lm-tree-item value="src" label="src" expanded>
          <lm-tree-item value="components" label="components">
            <lm-tree-item value="button" label="button.ts"></lm-tree-item>
            <lm-tree-item value="panel" label="panel.ts"></lm-tree-item>
          </lm-tree-item>
          <lm-tree-item value="index" label="index.ts"></lm-tree-item>
        </lm-tree-item>
        <lm-tree-item value="readme" label="README.md"></lm-tree-item>
        <lm-tree-item value="lazy" label="Lazy folder" has-children></lm-tree-item>
      </lm-tree>
    </section>

    <section class="section" data-page="table">
      <h2>Table</h2>
      <lm-table id="demo-table" caption="Team" striped sticky-header></lm-table>
    </section>

    <section class="section" data-page="chart">
      <h2>Chart</h2>
      <div class="demo-controls">
        <lm-select id="chart-type" label="Chart type" value="bar">
          <option value="bar">Bar</option>
          <option value="line">Line</option>
          <option value="area">Area</option>
          <option value="pie">Pie</option>
          <option value="donut">Donut</option>
        </lm-select>
        <lm-select id="chart-pattern" label="Pattern" value="solid">
          <option value="solid">Solid</option>
          <option value="lines">Lines</option>
          <option value="dots">Dots</option>
        </lm-select>
        <lm-select id="chart-legend" label="Legend" value="yes">
          <option value="yes">Legend on</option>
          <option value="no">Legend off</option>
        </lm-select>
      </div>
      <lm-chart
        id="chart-demo"
        label="Revenue by quarter"
        x-label="Quarter"
        y-label="Revenue"
        style="margin-block-start: var(--lm-space-4); max-inline-size: 40rem"
      ></lm-chart>
      <p id="chart-status" class="muted"></p>
      <p class="muted">
        Every type is a renderer registered by this page. Without a renderer the chart keeps its
        accessible data table and explains the missing engine instead of drawing an empty box.
      </p>
    </section>

    <section class="section" data-page="sparkline">
      <h2>Sparkline</h2>
      <p class="muted">
        Tendencias compactas para celdas, métricas y texto inline. Sin ejes, leyenda, tooltip ni
        tabla; el nombre accesible viene de <code>label</code> o <code>value-label</code>.
      </p>
      <div class="row">
        <div>
          <strong>Revenue</strong>
          <lm-sparkline
            id="sparkline-sample-line"
            label="Revenue trend"
            value-label="Revenue up 20% to 24"
            style="--lm-sparkline-width: 8rem"
          ></lm-sparkline>
        </div>
        <div>
          <strong>Latency</strong>
          <lm-sparkline
            id="sparkline-sample-area"
            type="area"
            label="Latency trend"
            style="--lm-sparkline-width: 8rem"
          ></lm-sparkline>
        </div>
        <div>
          <strong>Requests</strong>
          <lm-sparkline
            id="sparkline-sample-bar"
            type="bar"
            label="Requests trend"
            style="--lm-sparkline-width: 8rem"
          ></lm-sparkline>
        </div>
      </div>
      <div class="demo-controls">
        <lm-select id="sparkline-type" label="Type" value="line">
          <option value="line">Line</option>
          <option value="area">Area</option>
          <option value="bar">Bar</option>
        </lm-select>
        <lm-select id="sparkline-data" label="Dataset" value="growth">
          <option value="growth">Growth</option>
          <option value="volatile">Volatile</option>
          <option value="flat">Flat</option>
          <option value="single">Single value</option>
        </lm-select>
        <lm-select id="sparkline-state" label="State" value="data">
          <option value="data">Data</option>
          <option value="empty">Empty</option>
          <option value="error">Error</option>
        </lm-select>
        <lm-select id="sparkline-bounds" label="Bounds" value="auto">
          <option value="auto">Auto</option>
          <option value="zero">0–40</option>
        </lm-select>
      </div>
      <div class="row">
        <lm-sparkline id="sparkline-demo" label="Demo trend"></lm-sparkline>
      </div>
      <p id="sparkline-status" class="muted"></p>
    </section>

    <section class="section" data-page="empty-state">
      <h2>Empty state</h2>
      <div class="row">
        <lm-empty-state compact heading="No results" description="Try another search.">
          <lm-button slot="actions" variant="outline" size="sm">Clear filters</lm-button>
        </lm-empty-state>
      </div>
    </section>

    <section class="section" data-page="skeleton">
      <h2>Skeleton</h2>
      <lm-skeleton animated lines="3"></lm-skeleton>
      <div class="row">
        <lm-skeleton variant="circle" width="2.5rem" height="2.5rem" animation="pulse"></lm-skeleton>
        <lm-skeleton count="3" direction="row" width="3rem" height="3rem" radius="1rem"></lm-skeleton>
      </div>
      <lm-skeleton
        variant="rect"
        height="6rem"
        aspect-ratio="16 / 9"
        animation="shimmer"
      ></lm-skeleton>
      <lm-skeleton label="Loading summary" count="2" last-width="40%"></lm-skeleton>
    </section>

    <section class="section" data-page="alert">
      <h2>Alert</h2>
      <lm-alert tone="success" heading="Changes saved">
        Your profile is up to date.
      </lm-alert>
      <lm-alert tone="warning" heading="Quota almost reached" dismissible>
        You have used 90% of your storage.
        <lm-button slot="actions" size="sm" variant="outline">Upgrade</lm-button>
      </lm-alert>
    </section>

    <section class="section" data-page="progress">
      <h2>Progress</h2>
      <lm-progress label="Upload" value="40" show-value></lm-progress>
      <lm-progress label="Saving" indeterminate></lm-progress>
      <lm-progress label="Storage" type="circular" value="72"></lm-progress>
    </section>

    <section class="section" data-page="popover">
      <h2>Popover</h2>
      <lm-popover>
        <lm-button slot="trigger" variant="outline">Filters</lm-button>
        <div class="stack">
          <lm-input label="Search" name="popover-search"></lm-input>
          <lm-button size="sm">Apply</lm-button>
        </div>
      </lm-popover>
    </section>

    <section class="section" data-page="input">
      <h2>Input</h2>
      <div class="fields">
        <lm-input label="Email" name="email" type="email" placeholder="you@example.com"></lm-input>
        <lm-input
          label="Email"
          name="email-help"
          type="email"
          help-text="We never share your email."
        ></lm-input>
        <lm-input label="Company" name="company" required></lm-input>
        <lm-input
          label="Email"
          name="email-invalid"
          type="email"
          invalid
          error-message="Use a company address."
        ></lm-input>
        <lm-input label="Search" name="search" type="search" size="sm">
          <lm-icon slot="prefix" name="search"></lm-icon>
        </lm-input>
      </div>
    </section>

    <section class="section" data-page="phone-input">
      <h2>Phone input</h2>
      <div class="fields">
        <lm-phone-input
          label="Phone"
          name="phone"
          country="ES"
          help-text="National formatting with an E.164 value."
        ></lm-phone-input>
        <lm-phone-input
          label="International phone"
          name="phone-international"
          country="US"
          format="international"
          value="+1 202 555 0173"
        ></lm-phone-input>
        <lm-phone-input label="Required phone" name="phone-required" country="ES" required>
        </lm-phone-input>
        <lm-phone-input
          label="Invalid phone"
          name="phone-invalid"
          country="ES"
          invalid
          error-message="Use a reachable phone number."
        ></lm-phone-input>
        <lm-phone-input
          label="Readonly phone"
          name="phone-readonly"
          country="ES"
          value="+34600123456"
          readonly
        ></lm-phone-input>
        <lm-phone-input
          label="Disabled phone"
          name="phone-disabled"
          country="ES"
          value="+34600123456"
          disabled
        ></lm-phone-input>
      </div>
    </section>

    <section class="section" data-page="textarea">
      <h2>Textarea</h2>
      <div class="fields">
        <lm-textarea label="Notes" name="notes"></lm-textarea>
        <lm-textarea
          label="Notes"
          name="notes-help"
          help-text="Markdown is supported."
          rows="5"
        ></lm-textarea>
        <lm-textarea label="Required" name="notes-required" required></lm-textarea>
        <lm-textarea
          label="Notes"
          name="notes-invalid"
          invalid
          error-message="Add at least one line."
        ></lm-textarea>
      </div>
    </section>

    <section class="section" data-page="checkbox">
      <h2>Checkbox</h2>
      <div class="fields">
        <lm-checkbox label="Subscribe to updates"></lm-checkbox>
        <lm-checkbox
          label="Subscribe"
          help-text="One email per week."
          checked
        ></lm-checkbox>
        <lm-checkbox label="Accept terms" required></lm-checkbox>
        <lm-checkbox
          label="Accept terms"
          invalid
          error-message="You must accept the terms."
        ></lm-checkbox>
        <lm-checkbox label="Select all" indeterminate></lm-checkbox>
      </div>
    </section>

    <section class="section" data-page="switch">
      <h2>Switch</h2>
      <div class="fields">
        <lm-switch label="Notifications"></lm-switch>
        <lm-switch
          label="Notifications"
          help-text="You can change this later."
          checked
        ></lm-switch>
        <lm-switch label="Enable notifications" required></lm-switch>
        <lm-switch
          label="Enable notifications"
          invalid
          error-message="Enable notifications to continue."
        ></lm-switch>
      </div>
    </section>

    <section class="section" data-page="radio-group">
      <h2>Radio group</h2>
      <div class="fields">
        <lm-radio-group label="Plan" name="plan">
          <lm-radio value="free">Free</lm-radio>
          <lm-radio value="pro">Pro</lm-radio>
          <lm-radio value="team">Team</lm-radio>
        </lm-radio-group>
        <lm-radio-group
          label="Billing"
          name="billing"
          orientation="horizontal"
          help-text="You can change this later."
        >
          <lm-radio value="monthly">Monthly</lm-radio>
          <lm-radio value="yearly">Yearly</lm-radio>
        </lm-radio-group>
        <lm-radio-group label="Required plan" name="plan-required" required>
          <lm-radio value="free">Free</lm-radio>
          <lm-radio value="pro">Pro</lm-radio>
        </lm-radio-group>
        <lm-radio-group
          label="Plan"
          name="plan-invalid"
          invalid
          error-message="Select a plan to continue."
        >
          <lm-radio value="free">Free</lm-radio>
          <lm-radio value="pro">Pro</lm-radio>
        </lm-radio-group>
      </div>
    </section>

    <section class="section" data-page="select">
      <h2>Select</h2>
      <div class="fields">
        <lm-select label="Plan" name="plan">
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team" disabled>Team</option>
        </lm-select>
        <lm-select
          label="Plan"
          name="plan-placeholder"
          placeholder="Choose a plan"
          help-text="You can change this later."
        >
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </lm-select>
        <lm-select label="Required plan" name="plan-required" required>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </lm-select>
        <lm-select
          label="Plan"
          name="plan-invalid"
          invalid
          error-message="Select a plan to continue."
        >
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </lm-select>
        <lm-select label="Contact" name="contact">
          <lm-option value="ada" label="Ada Lovelace">
            <span slot="media" class="avatar">A</span>
            <span slot="label">Ada Lovelace</span>
            <span slot="description">ada@example.com</span>
          </lm-option>
          <lm-option value="alan" label="Alan Turing">
            <span slot="media" class="avatar">B</span>
            <span slot="label">Alan Turing</span>
            <span slot="description">alan@example.com</span>
          </lm-option>
        </lm-select>
      </div>
    </section>

    <section class="section" data-page="pickers">
      <h2>Pickers</h2>
      <div class="fields">
        <lm-date-picker
          label="Start date"
          name="start-date"
          value="2026-12-09"
          help-text="Reports use this date."
        ></lm-date-picker>
        <lm-date-picker
          label="Deadline"
          name="deadline"
          min="2026-12-01"
          max="2027-01-31"
          placeholder="Choose a deadline"
        ></lm-date-picker>
        <lm-date-picker
          label="Required date"
          name="required-date"
          required
          invalid
          error-message="Choose a date to continue."
        ></lm-date-picker>
        <lm-date-range-picker
          label="Reporting period"
          name="period"
          start="2026-12-01"
          end="2026-12-15"
          help-text="Select the first and last day of the period."
        ></lm-date-range-picker>
        <lm-time-picker
          label="Start time"
          name="start-time"
          value="09:30"
          help-text="Office hours are 9 to 17."
        ></lm-time-picker>
        <lm-time-picker
          label="Check-in"
          name="check-in"
          precision="second"
          step="5"
          min="08:00"
          max="17:30"
          value="09:30:00"
        ></lm-time-picker>
        <lm-timezone-picker
          label="Time zone"
          name="time-zone"
          value="Europe/Madrid"
          offset-at="2026-07-15T12:00:00Z"
          help-text="Used to schedule meetings across teams."
        ></lm-timezone-picker>
        <lm-timezone-picker
          label="Team zone"
          name="team-zone"
          label-format="city"
          show-offset="false"
          value="America/New_York"
        ></lm-timezone-picker>
        <lm-color-picker
          label="Brand color"
          name="brand-color"
          value="#4666e0"
          presets='["#16181d", "#4666e0", "#16a34a", "#dc2626"]'
          help-text="Used for primary actions and links."
        ></lm-color-picker>
        <lm-color-picker
          label="Overlay color"
          name="overlay-color"
          alpha
          value="#16181d80"
          format="rgb"
        ></lm-color-picker>
      </div>
      <lm-color-swatch color="#4666e0" label="Accent"></lm-color-swatch>
      <lm-calendar label="Availability" value="2026-12-09"></lm-calendar>
      <lm-time-list label="Quiet hours" value="22:00" step="30"></lm-time-list>
      <lm-timezone-list label="World clocks" value="Europe/Madrid"></lm-timezone-list>
    </section>

    <section class="section" data-page="dropzone">
      <h2>Dropzone</h2>
      <div class="demo-controls">
        <lm-select id="dropzone-accept" label="Accept" value="image/*,.pdf">
          <option value="">Any payload</option>
          <option value="image/*,.pdf">Images and PDFs</option>
          <option value=".csv">CSV only</option>
        </lm-select>
        <lm-select id="dropzone-multiple" label="Multiple" value="yes">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="dropzone-max-files" label="Max files" value="8">
          <option value="">None</option>
          <option value="1">1</option>
          <option value="8">8</option>
        </lm-select>
        <lm-select id="dropzone-max-size" label="Max size" value="5242880">
          <option value="">None</option>
          <option value="1024">1 KB</option>
          <option value="5242880">5 MB</option>
        </lm-select>
        <lm-select id="dropzone-min-size" label="Min size" value="">
          <option value="">None</option>
          <option value="1">1 byte</option>
          <option value="1024">1 KB</option>
        </lm-select>
        <lm-select id="dropzone-paste" label="Paste" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="dropzone-directories" label="Directories" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="dropzone-max-depth" label="Max depth" value="4">
          <option value="1">1</option>
          <option value="4">4</option>
        </lm-select>
        <lm-select id="dropzone-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="dropzone-label" label="Accessible name" value="Uploads">
          <option value="Uploads">Uploads</option>
          <option value="Paste area">Paste area</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <button id="dropzone-simulate" type="button">Simulate a drop</button>
        <p id="dropzone-status" class="muted"></p>
      </div>
      <lm-dropzone
        id="dropzone-demo"
        label="Uploads"
        multiple
        accept="image/*,.pdf"
        max-files="8"
        max-size="5242880"
      >
        <strong>Drop images or PDFs here</strong>
        <br />
        Files, links and custom payloads are accepted.
      </lm-dropzone>
    </section>

    <section class="section" data-page="file-picker">
      <h2>File picker</h2>
      <div class="demo-controls">
        <lm-select id="picker-accept" label="Accept" value="image/*,.pdf">
          <option value="">Any file</option>
          <option value="image/*,.pdf">Images and PDFs</option>
          <option value=".csv">CSV only</option>
        </lm-select>
        <lm-select id="picker-multiple" label="Multiple" value="yes">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="picker-max-files" label="Max files" value="5">
          <option value="">None</option>
          <option value="1">1</option>
          <option value="5">5</option>
        </lm-select>
        <lm-select id="picker-max-size" label="Max size" value="5242880">
          <option value="">None</option>
          <option value="1024">1 KB</option>
          <option value="5242880">5 MB</option>
        </lm-select>
        <lm-select id="picker-max-total" label="Max total size" value="10485760">
          <option value="">None</option>
          <option value="10485760">10 MB</option>
        </lm-select>
        <lm-select id="picker-min-size" label="Min size" value="">
          <option value="">None</option>
          <option value="1">1 byte</option>
          <option value="1024">1 KB</option>
        </lm-select>
        <lm-select id="picker-help" label="Help text" value="Images or PDFs, up to 5 MB each.">
          <option value="Images or PDFs, up to 5 MB each.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="picker-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Choose a valid file.">Custom error</option>
        </lm-select>
        <lm-select id="picker-dropzone" label="Dropzone" value="yes">
          <option value="no">Button only</option>
          <option value="yes">Visible</option>
        </lm-select>
        <lm-select id="picker-directory" label="Directory" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="picker-capture" label="Capture" value="">
          <option value="">None</option>
          <option value="user">User camera</option>
          <option value="environment">Environment camera</option>
        </lm-select>
        <lm-select id="picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
      </div>
      <p id="picker-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-file-picker
        id="picker-demo"
        label="Attachments"
        name="attachments"
        accept="image/*,.pdf"
        multiple
        max-files="5"
        max-size="5242880"
        max-total-size="10485760"
        help-text="Images or PDFs, up to 5 MB each."
      ></lm-file-picker>
      <lm-file-picker label="Contract" name="contract" accept=".pdf" dropzone="false">
      </lm-file-picker>
    </section>

    <section class="section" data-page="file-icon">
      <h2>File icon</h2>
      <div class="demo-controls">
        <lm-select id="file-icon-format" label="Format" value="image/png|photo.png">
          <option value="image/png|photo.png">Image · photo.png</option>
          <option value="image/svg+xml|diagram.svg">Image · diagram.svg</option>
          <option value="audio/mpeg|track.mp3">Audio · track.mp3</option>
          <option value="video/mp4|clip.mp4">Video · clip.mp4</option>
          <option value="text/plain|notes.txt">Text · notes.txt</option>
          <option value="text/plain|README">Text · README</option>
          <option value="text/markdown|readme.md">Text · readme.md</option>
          <option value="text/html|page.html">Web · page.html</option>
          <option value="text/css|styles.css">Web · styles.css</option>
          <option value="text/x-scss|theme.scss">Web · theme.scss</option>
          <option value="text/plain|app.ts">Code · app.ts (extensión)</option>
          <option value="application/javascript|app.js">Code · app.js</option>
          <option value="application/x-sh|deploy.sh">Shell · deploy.sh</option>
          <option value="text/x-shellscript|build.zsh">Shell · build.zsh</option>
          <option value="application/json|package.json">Data · package.json</option>
          <option value="text/xml|feed.xml">Data · feed.xml</option>
          <option value="text/plain|config.json">Data · config.json (extensión)</option>
          <option value="application/toml|Cargo.toml">Config · Cargo.toml</option>
          <option value="text/csv|data.csv">Spreadsheet · data.csv</option>
          <option value="text/plain|data.tsv">Spreadsheet · data.tsv (extensión)</option>
          <option
            value="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet|budget.xlsx"
          >
            Spreadsheet · budget.xlsx
          </option>
          <option
            value="application/vnd.openxmlformats-officedocument.presentationml.presentation|slides.pptx"
          >
            Presentation · slides.pptx
          </option>
          <option
            value="application/vnd.openxmlformats-officedocument.wordprocessingml.document|report.docx"
          >
            Document · report.docx
          </option>
          <option value="application/msword|legacy.doc">Document · legacy.doc</option>
          <option value="application/pdf|report.pdf">PDF · report.pdf</option>
          <option value="application/zip|bundle.zip">Archive · bundle.zip</option>
          <option value="application/vnd.rar|bundle.rar">Archive · bundle.rar</option>
          <option value="application/x-7z-compressed|bundle.7z">Archive · bundle.7z</option>
          <option value="application/gzip|archive.tar.gz">Archive · archive.tar.gz</option>
          <option value="application/x-sqlite3|app.db">Database · app.db</option>
          <option value="application/x-duckdb|warehouse.duckdb">
            Database · warehouse.duckdb
          </option>
          <option value="application/sql|schema.sql">Database · schema.sql</option>
          <option value="font/woff2|font.woff2">Font · font.woff2</option>
          <option value="font/ttf|font.ttf">Font · font.ttf</option>
          <option value="application/vnd.adobe.photoshop|mockup.psd">Design · mockup.psd</option>
          <option value="application/figma|mockup.fig">Design · mockup.fig</option>
          <option value="application/epub+zip|book.epub">Ebook · book.epub</option>
          <option value="model/stl|model.stl">CAD · model.stl</option>
          <option value="application/x-msdownload|setup.exe">Executable · setup.exe</option>
          <option value="application/x-msi|installer.msi">Executable · installer.msi</option>
          <option value="application/wasm|module.wasm">Binary · module.wasm</option>
          <option value="application/x-pem-file|cert.pem">Certificate · cert.pem</option>
          <option value="application/octet-stream|unknown.bin">
            Fallback · unknown.bin
          </option>
          <option value="application/octet-stream|data.csv">Fallback · data.csv</option>
          <option value="|README">Fallback · README sin MIME</option>
        </lm-select>
        <lm-select id="file-icon-kind" label="Kind" value="file">
          <option value="file">File</option>
          <option value="directory">Directory</option>
          <option value="link">Link</option>
        </lm-select>
        <lm-select id="file-icon-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="file-icon-color" label="Icon color">
          <option value="">Default</option>
          <option value="var(--lm-color-accent)">Accent</option>
          <option value="var(--lm-color-danger)">Danger</option>
          <option value="var(--lm-color-success)">Success</option>
          <option value="var(--lm-color-warning)">Warning</option>
          <option value="var(--lm-color-text)">Text</option>
          <option value="var(--lm-color-text-muted)">Muted</option>
        </lm-select>
        <lm-select id="file-icon-extension-color" label="Extension color">
          <option value="">Default</option>
          <option value="var(--lm-color-accent)">Accent</option>
          <option value="var(--lm-color-danger-text)">Danger</option>
          <option value="var(--lm-color-success-text)">Success</option>
          <option value="var(--lm-color-warning-text)">Warning</option>
          <option value="var(--lm-color-text)">Text</option>
          <option value="var(--lm-color-text-muted)">Muted</option>
        </lm-select>
        <lm-select id="file-icon-extension" label="Extension override" value="">
          <option value="">From name</option>
          <option value="pdf">pdf</option>
          <option value="7z">7z</option>
          <option value="verylongname">truncated badge</option>
        </lm-select>
        <lm-select id="file-icon-label" label="Accessible name" value="File icon preview">
          <option value="File icon preview">Icon preview</option>
          <option value="none">None (decorative)</option>
        </lm-select>
        <lm-select id="file-icon-source" label="Source" value="fields">
          <option value="fields">Name + MIME</option>
          <option value="file">File object</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-4)">
        <lm-file-icon
          id="file-icon-demo"
          name="photo.png"
          mime-type="image/png"
          label="File icon preview"
        ></lm-file-icon>
        <span id="file-icon-status" class="muted"></span>
      </div>
    </section>

    <section class="section" data-page="file-preview">
      <h2>File preview</h2>
      <div class="demo-controls">
        <lm-select id="file-preview-sample" label="Sample" value="diagram">
          <option value="diagram">Image · diagram.svg</option>
          <option value="notes">Text · notes.txt</option>
          <option value="package">Text · package.json</option>
          <option value="archive">Icon · bundle.zip</option>
        </lm-select>
        <lm-select id="file-preview-renderer" label="Renderer" value="">
          <option value="">Auto</option>
          <option value="icon">Icon fallback</option>
          <option value="text">Text</option>
          <option value="custom-text">Custom text renderer</option>
        </lm-select>
        <lm-select id="file-preview-length" label="Text limit" value="120">
          <option value="60">60 bytes</option>
          <option value="120">120 bytes</option>
          <option value="20000">20 000 bytes</option>
        </lm-select>
        <lm-select id="file-preview-name" label="Name override" value="">
          <option value="">From file</option>
          <option value="Custom name.txt">Custom name.txt</option>
          <option value="Renamed image.svg">Renamed image.svg</option>
        </lm-select>
        <lm-select id="file-preview-alt" label="Accessible description" value="File preview demo">
          <option value="File preview demo">Description</option>
          <option value="">None</option>
        </lm-select>
      </div>
      <lm-file-picker
        id="file-preview-picker"
        label="Local file"
        dropzone="false"
        help-text="Pick a file to preview it locally. Nothing is uploaded."
      ></lm-file-picker>
      <lm-file-preview
        id="file-preview-demo"
        alt="File preview demo"
        style="block-size: 14rem; max-inline-size: 26rem; margin-block-start: var(--lm-space-4)"
      ></lm-file-preview>
      <p id="file-preview-status" class="muted"></p>
    </section>

    <section class="section" data-page="code">
      <h2>Code</h2>
      <div class="demo-controls">
        <lm-select id="code-sample" label="Sample" value="typescript">
          <option value="typescript">TypeScript · main.ts</option>
          <option value="javascript">JavaScript · app.js</option>
          <option value="jsx">JSX · App.jsx</option>
          <option value="tsx">TSX · App.tsx</option>
          <option value="json">JSON · package.json</option>
          <option value="css">CSS · styles.css</option>
          <option value="html">HTML · index.html</option>
          <option value="lit">Lit · greeting.lit</option>
          <option value="shell">Shell · deploy.sh</option>
          <option value="sql">SQL · query.sql</option>
          <option value="diff">Diff · change.diff</option>
          <option value="python">Python · main.py</option>
          <option value="rust">Rust · main.rs</option>
          <option value="yaml">YAML · config.yaml</option>
          <option value="markdown">Markdown · README.md</option>
          <option value="graphql">GraphQL · schema.graphql</option>
          <option value="dockerfile">Dockerfile · Dockerfile</option>
          <option value="plaintext">Plain text · notes.txt</option>
        </lm-select>
        <lm-select id="code-layout" label="Layout" value="full">
          <option value="full">Line numbers + copy</option>
          <option value="plain">Plain</option>
          <option value="wrap">Wrap + copy</option>
        </lm-select>
      </div>
      <lm-code
        id="code-demo"
        language="typescript"
        line-numbers
        copy
        label="Code demo"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-code>
      <p id="code-status" class="muted"></p>
    </section>

    <section class="section" data-page="editors">
      <h2>Editors</h2>
      <div class="demo-controls">
        <lm-select id="editor-sample" label="Sample" value="typescript">
          <option value="typescript">TypeScript · main.ts</option>
          <option value="javascript">JavaScript · app.js</option>
          <option value="jsx">JSX · App.jsx</option>
          <option value="tsx">TSX · App.tsx</option>
          <option value="json">JSON · package.json</option>
          <option value="css">CSS · styles.css</option>
          <option value="completion">Autocomplete · suggestions.ts</option>
          <option value="broken">Diagnostics · broken.ts</option>
          <option value="embedded">Diagnostics · embedded.html</option>
          <option value="jsxBroken">Diagnostics · broken.jsx</option>
          <option value="python">Python · main.py</option>
          <option value="rust">Rust · main.rs</option>
          <option value="yaml">YAML · config.yaml</option>
          <option value="markdown">Markdown · README.md</option>
          <option value="graphql">GraphQL · schema.graphql</option>
          <option value="dockerfile">Dockerfile · Dockerfile</option>
        </lm-select>
        <lm-select id="editor-mode" label="Mode" value="edit">
          <option value="edit">Editable</option>
          <option value="readonly">Read-only</option>
          <option value="loading">Loading</option>
        </lm-select>
        <lm-select id="editor-layout" label="Layout" value="gutter">
          <option value="gutter">Line numbers</option>
          <option value="plain">Plain</option>
          <option value="wrap">Wrap</option>
        </lm-select>
      </div>
      <lm-code-editor
        id="editor-demo"
        language="typescript"
        line-numbers
        label="Code editor demo"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-code-editor>
      <p id="editor-status" class="muted">Type into the editor or press Ctrl/Cmd+S.</p>
      <p class="muted">
        Autocomplete is enabled: load <strong>Autocomplete · suggestions.ts</strong>, type
        <code>co</code>, or press Ctrl/Cmd+Space at the end of a word. Document symbols appear
        before provider keywords. Load <strong>Diagnostics · broken.ts</strong> to see syntax
        underlines and the status counters, or <strong>Diagnostics · embedded.html</strong> to
        see diagnostics inside <code>script</code> and <code>style</code>.
      </p>

      <h3 style="margin-block-start: var(--lm-space-6)">Thin host</h3>
      <lm-editor id="editor-host" label="Custom editor demo">
        <span slot="header">Custom surface</span>
        <div
          slot="surface"
          contenteditable="true"
          style="min-block-size: 6rem; outline: none"
        >Editable content for a custom engine.</div>
        <span slot="status">lm-editor · not persisted</span>
        <lm-button slot="actions" size="sm" variant="outline" id="editor-host-save"
          >Save</lm-button
        >
      </lm-editor>
    </section>

    <section class="section" data-page="markdown">
      <h2>Markdown</h2>
      <div class="demo-controls">
        <lm-select id="markdown-sample" label="Sample" value="readme">
          <option value="readme">Readme</option>
          <option value="code">Code fence</option>
          <option value="safety">Safety</option>
        </lm-select>
      </div>
      <lm-markdown
        id="markdown-demo"
        label="Markdown preview"
        style="margin-block-start: var(--lm-space-4); max-inline-size: 44rem"
      ></lm-markdown>
    </section>

    <section class="section" data-page="console">
      <h2>Console</h2>
      <div class="demo-controls">
        <lm-button id="console-write" variant="outline">Write sample</lm-button>
        <lm-button id="console-clear" variant="outline">Clear</lm-button>
      </div>
      <lm-console
        id="console-demo"
        label="Console demo"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-console>
    </section>

    <section class="section" data-page="prompt">
      <h2>Prompt</h2>
      <p class="muted">
        Enter submits; Shift+Enter adds a line. The row grows up to
        <code>--lm-prompt-max-height</code> and then scrolls.
      </p>
      <lm-prompt
        id="prompt-demo"
        prompt="$"
        language="shell"
        label="Shell command"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-prompt>
      <p id="prompt-status" class="muted"></p>
      <p class="muted">
        SQL REPL composition with diagnostics: the provider underlines unclosed strings and dangling
        commas. Try <code>select 'oops</code> or <code>select 1,</code>. The prompt owns no parser.
      </p>
      <lm-prompt
        id="prompt-sql"
        prompt="sql&gt;"
        language="sql"
        label="SQL statement"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-prompt>
      <p id="prompt-sql-status" class="muted"></p>
    </section>

    <section class="section" data-page="terminal">
      <h2>Terminal</h2>
      <p class="muted">
        Simulated PTY rendered with the optional xterm adapter. Click the terminal and type
        <code>help</code>. The plain text view is read-only.
      </p>
      <div class="demo-controls" style="margin-block-start: var(--lm-space-4)">
        <lm-switch id="terminal-plain" label="Plain text view"></lm-switch>
        <lm-button id="terminal-help" variant="outline" size="sm">Help</lm-button>
        <lm-button id="terminal-clear" variant="outline" size="sm">Clear view</lm-button>
        <lm-button id="terminal-reconnect" variant="outline" size="sm">Reconnect</lm-button>
      </div>
      <lm-terminal
        id="terminal-demo"
        label="Simulated terminal"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-terminal>
      <p id="terminal-status" class="muted"></p>
    </section>

    <section class="section" data-page="keyboard">
      <h2>Keyboard</h2>
      <lm-keyboard id="keyboard-demo" label="Numeric keypad">
        <lm-keyboard-key value="1" label="1"></lm-keyboard-key>
        <lm-keyboard-key value="2" label="2"></lm-keyboard-key>
        <lm-keyboard-key value="3" label="3"></lm-keyboard-key>
        <lm-keyboard-key value="delete" label="Del"></lm-keyboard-key>
        <lm-keyboard-key value="shift" label="Shift" toggle></lm-keyboard-key>
        <lm-keyboard-key value="enter" label="Enter"></lm-keyboard-key>
      </lm-keyboard>
      <p id="keyboard-status" class="muted"></p>
    </section>

    <section class="section" data-page="flag">
      <h2>Flag</h2>
      <div class="demo-controls">
        <lm-select id="flag-country" label="Country" value="es">
          <option value="es">Spain</option>
          <option value="fr">France</option>
          <option value="de">Germany</option>
          <option value="it">Italy</option>
          <option value="pt">Portugal</option>
          <option value="gb">United Kingdom</option>
          <option value="us">United States</option>
          <option value="mx">Mexico</option>
          <option value="ar">Argentina</option>
          <option value="br">Brazil</option>
          <option value="jp">Japan</option>
          <option value="cn">China</option>
          <option value="in">India</option>
          <option value="au">Australia</option>
          <option value="ca">Canada</option>
          <option value="eu">European Union</option>
          <option value="zz">Unknown (zz)</option>
        </lm-select>
        <lm-select id="flag-label" label="Accessible name" value="auto">
          <option value="auto">Country name</option>
          <option value="none">None (decorative)</option>
          <option value="custom">Custom label</option>
        </lm-select>
        <lm-select id="flag-shape" label="Shape" value="rect">
          <option value="rect">Rect</option>
          <option value="circle">Circle</option>
        </lm-select>
        <lm-select id="flag-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
      </div>
      <div
        class="row"
        style="align-items: center; gap: var(--lm-space-3); margin-block-start: var(--lm-space-4)"
      >
        <lm-flag id="flag-demo" country="es" label="Spain"></lm-flag>
        <span id="flag-status" class="muted">es · rect · md</span>
      </div>
      <div
        class="row"
        style="align-items: center; gap: var(--lm-space-3); margin-block-start: var(--lm-space-3)"
      >
        <span class="muted"><lm-flag country="es" size="sm"></lm-flag> ES</span>
        <span class="muted"><lm-flag country="fr" size="sm"></lm-flag> FR</span>
        <span class="muted"><lm-flag country="de" size="sm"></lm-flag> DE</span>
        <span class="muted"><lm-flag country="jp" size="sm"></lm-flag> JP</span>
        <span class="muted"><lm-flag country="br" size="sm"></lm-flag> BR</span>
        <span class="muted"><lm-flag country="us" size="sm"></lm-flag> US</span>
      </div>
    </section>

    <section class="section" data-page="scrollbar">
      <h2>Scrollbar</h2>
      <div class="demo-controls">
        <lm-select id="scrollbar-label" label="Label" value="Activity log">
          <option value="Activity log">Activity log</option>
          <option value="none">None (decorative region)</option>
        </lm-select>
        <lm-select id="scrollbar-focusable" label="Focusable" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="scrollbar-width" label="Firefox width" value="auto">
          <option value="auto">Auto</option>
          <option value="thin">Thin</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="scrollbar-gutter" label="Gutter" value="stable">
          <option value="auto">Auto</option>
          <option value="stable">Stable</option>
          <option value="both-edges">Both edges</option>
        </lm-select>
        <lm-select id="scrollbar-size" label="Chromium/WebKit size" value="0.5rem">
          <option value="0.25rem">Small</option>
          <option value="0.5rem">Medium</option>
          <option value="0.75rem">Large</option>
        </lm-select>
        <lm-select id="scrollbar-overscroll" label="Overscroll" value="auto">
          <option value="auto">Auto</option>
          <option value="contain">Contain</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <p id="scrollbar-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-scrollbar id="scrollbar-demo" label="Activity log" class="scroll-demo" style="max-block-size: 10rem">
        <p>Entry 1 · Build finished</p>
        <p>Entry 2 · Deployment queued</p>
        <p>Entry 3 · Tests passed</p>
        <p>Entry 4 · Review requested</p>
        <p>Entry 5 · Merge prepared</p>
        <p>Entry 6 · Cache warmed</p>
        <p>Entry 7 · Release published</p>
        <p>Entry 8 · Health check ok</p>
        <p>Entry 9 · Backup completed</p>
        <p>Entry 10 · Snapshot stored</p>
        <p>Entry 11 · Logs rotated</p>
        <p>Entry 12 · Session closed</p>
      </lm-scrollbar>
    </section>

    <section class="section" data-page="slider">
      <h2>Slider</h2>
      <div class="fields">
        <lm-slider label="Volume" name="volume" value="40"></lm-slider>
        <lm-slider
          label="Volume"
          name="volume-help"
          min="0"
          max="11"
          step="1"
          value="7"
          help-text="Applies to the current output."
        ></lm-slider>
        <lm-slider
          label="Quality"
          name="quality"
          min="0"
          max="100"
          levels="10"
          value="40"
          help-text="Ten fixed increments."
        ></lm-slider>
        <lm-slider
          label="Zoom"
          name="zoom"
          min="0"
          max="100"
          step="any"
          value="37"
          show-value
          sticky-points="0:2, 50:4, 100:2"
          sticky-threshold="1"
          help-text="Continuous movement with sticky control points at 0, 50 and 100."
        ></lm-slider>
        <lm-slider label="Progress" name="progress" value="60" disabled></lm-slider>
        <lm-slider
          label="Volume"
          name="volume-invalid"
          value="120"
          invalid
          error-message="Value out of range."
        ></lm-slider>
      </div>
    </section>

    <section class="section" data-page="layout-primitives">
      <h2>Layout primitives</h2>
      <lm-column gap="lg">
        <lm-row gap="sm">
          <strong>Cluster</strong>
          <lm-button size="sm">Save</lm-button>
          <lm-button size="sm" variant="outline">Cancel</lm-button>
          <lm-button size="sm" variant="ghost">Reset</lm-button>
        </lm-row>
        <lm-grid min="12rem" gap="sm">
          <div class="demo-item">Auto 1</div>
          <div class="demo-item">Auto 2</div>
          <div class="demo-item">Auto 3</div>
          <div class="demo-item">Auto 4</div>
        </lm-grid>
        <lm-grid columns="3" min="0" gap="sm">
          <div class="demo-item">Fixed 1</div>
          <div class="demo-item">Fixed 2</div>
          <div class="demo-item">Fixed 3</div>
        </lm-grid>
      </lm-column>
    </section>

    <section class="section" data-page="page-grid">
      <h2>Page grid</h2>
      <lm-page-grid gap="md" class="demo-page-grid">
        <div class="demo-item" data-span="8">Main · 8/12</div>
        <aside class="demo-item" data-span="4">Aside · 4/12</aside>
        <div class="demo-item" data-span="4">Card · 4/12</div>
        <div class="demo-item" data-span="4">Card · 4/12</div>
        <div class="demo-item" data-span="4">Card · 4/12</div>
      </lm-page-grid>
    </section>

    <section class="section" data-page="breadcrumb">
      <h2>Breadcrumb</h2>
      <lm-breadcrumb>
        <lm-breadcrumb-item href="#">Home</lm-breadcrumb-item>
        <lm-breadcrumb-item href="#">Library</lm-breadcrumb-item>
        <lm-breadcrumb-item current>Data</lm-breadcrumb-item>
      </lm-breadcrumb>
    </section>

    <section class="section" data-page="pagination">
      <h2>Pagination</h2>
      <lm-column gap="sm">
        <lm-pagination id="pagination-demo" total="12" page="6"></lm-pagination>
        <span id="pagination-value" class="muted">Page 6 of 12</span>
      </lm-column>
    </section>

    <section class="section" data-page="accordion">
      <h2>Accordion</h2>
      <lm-accordion>
        <lm-details label="Shipping" open>
          <p>Orders ship in 2–3 business days.</p>
        </lm-details>
        <lm-details label="Returns">
          <p>Return within 30 days.</p>
        </lm-details>
        <lm-details label="Support" disabled>
          <p>Unavailable in this demo.</p>
        </lm-details>
      </lm-accordion>
    </section>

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

    <section class="section" data-page="reorderable-list">
      <h2>Reorderable list</h2>
      <p class="muted">
        Drag the handle to reorder. Focus an item and use Alt+Up/Alt+Down for keyboard reordering.
      </p>
      <ul id="reorder-list" class="reorder-list">
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Inbox</span>
        </li>
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Today</span>
        </li>
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Upcoming</span>
        </li>
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Projects</span>
        </li>
        <li class="reorder-item" tabindex="0">
          <span class="reorder-handle" aria-hidden="true">⠿</span><span>Archive</span>
        </li>
      </ul>
      <p class="muted">Order: <span id="reorder-status"></span></p>
    </section>

    <section class="section" data-page="badge">
      <h2>Badge</h2>
      <div class="demo-controls">
        <lm-select id="badge-tone" label="Tone" value="success">
          <option value="neutral">Neutral</option>
          <option value="primary">Primary</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="badge-variant" label="Variant" value="soft">
          <option value="solid">Solid</option>
          <option value="soft">Soft</option>
          <option value="outline">Outline</option>
        </lm-select>
        <lm-select id="badge-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="badge-pill" label="Pill" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="badge-content" label="Content" value="Active">
          <option value="New">New</option>
          <option value="Active">Active</option>
          <option value="3 failed">3 failed</option>
          <option value="Long status label">Long status label</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-badge id="badge-demo" tone="success">Active</lm-badge>
        <span id="badge-status" class="muted"></span>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-4)">
        <lm-badge>Neutral</lm-badge>
        <lm-badge tone="primary">Primary</lm-badge>
        <lm-badge tone="success">Active</lm-badge>
        <lm-badge tone="warning">Review</lm-badge>
        <lm-badge tone="danger">Failed</lm-badge>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-badge variant="solid">Solid</lm-badge>
        <lm-badge variant="outline">Outline</lm-badge>
        <lm-badge size="sm">Small</lm-badge>
        <lm-badge size="lg" pill>Pill</lm-badge>
      </div>
    </section>

    <section class="section" data-page="divider">
      <h2>Divider</h2>
      <div class="demo-controls">
        <lm-select id="divider-orientation" label="Orientation" value="horizontal">
          <option value="horizontal">Horizontal</option>
          <option value="vertical">Vertical</option>
        </lm-select>
        <lm-select id="divider-decorative" label="Decorative" value="no">
          <option value="no">No (separator)</option>
          <option value="yes">Yes (presentation)</option>
        </lm-select>
        <lm-select id="divider-thickness" label="Thickness" value="1px">
          <option value="1px">1 px</option>
          <option value="2px">2 px</option>
          <option value="4px">4 px</option>
        </lm-select>
      </div>
      <div class="divider-stage" id="divider-stage" data-orientation="horizontal">
        <span>Section above</span>
        <lm-divider id="divider-demo"></lm-divider>
        <span>Section below</span>
      </div>
      <p id="divider-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-column gap="md">
        <span>Section above</span>
        <lm-divider></lm-divider>
        <span>Section below</span>
        <lm-row gap="sm">
          <span>Inbox</span>
          <lm-divider vertical></lm-divider>
          <span>Archive</span>
          <lm-divider vertical></lm-divider>
          <span>Trash</span>
        </lm-row>
      </lm-column>
    </section>

    <section class="section" data-page="card">
      <h2>Card</h2>
      <lm-grid min="16rem" gap="md">
        <lm-card>
          <h3 slot="header">Account</h3>
          <p>Signed in as Ada Lovelace.</p>
          <lm-badge slot="footer" tone="success">Active</lm-badge>
        </lm-card>
        <lm-card variant="elevated">
          <div slot="media" class="card-media"></div>
          <h3 slot="header">Weekend trail</h3>
          <p>12 km, moderate difficulty.</p>
          <lm-button slot="footer" size="sm" variant="outline">Open</lm-button>
        </lm-card>
        <lm-card variant="filled">
          <h3 slot="header">Filled surface</h3>
          <p>Uses the sunken surface token.</p>
        </lm-card>
      </lm-grid>
    </section>

    <section class="section" data-page="format-number">
      <h2>Format number</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Number</span>
          <lm-format-number value="1234.5"></lm-format-number>
        </div>
        <div class="row">
          <span class="muted">Currency</span>
          <lm-format-number value="12.5" type="currency" currency="EUR"></lm-format-number>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-date">
      <h2>Format date</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Date</span>
          <lm-format-date
            date="2024-03-05T12:00:00Z"
            time-zone="UTC"
            weekday="long"
            month="long"
            day="numeric"
          ></lm-format-date>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-bytes">
      <h2>Format bytes</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Bytes</span>
          <lm-format-bytes value="1536" display="long"></lm-format-bytes>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-phone">
      <h2>Format phone</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Phone</span>
          <lm-format-phone value="+34 600 123 456"></lm-format-phone>
        </div>
        <div class="row">
          <span class="muted">Phone international</span>
          <lm-format-phone value="+34 600 123 456" format="international"></lm-format-phone>
        </div>
        <div class="row">
          <span class="muted">Phone E.164</span>
          <lm-format-phone value="600 123 456" country="ES" format="e164"></lm-format-phone>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-relative">
      <h2>Format relative time</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Relative</span>
          <lm-relative-time date="2024-01-07T12:00:00Z"></lm-relative-time>
        </div>
      </div>
    </section>

    <section class="section" data-page="menu">
      <h2>Menu</h2>
      <div class="demo-controls">
        <lm-select id="menu-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="menu-placement" label="Placement" value="bottom-start">
          <option value="bottom-start">bottom-start</option>
          <option value="bottom-end">bottom-end</option>
          <option value="top-start">top-start</option>
          <option value="top-end">top-end</option>
          <option value="right-start">right-start</option>
          <option value="left-start">left-start</option>
        </lm-select>
        <lm-select id="menu-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="menu-label" label="Accessible name" value="Actions">
          <option value="Actions">Actions</option>
          <option value="More actions">More actions</option>
        </lm-select>
      </div>
      <p id="menu-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-menu id="menu-demo">
          <lm-button slot="trigger" variant="outline">Actions</lm-button>
          <lm-menu-item href="#menu-profile">Profile</lm-menu-item>
          <lm-menu-item>
            More
            <lm-menu slot="submenu" placement="right-start">
              <lm-menu-item href="#menu-settings">Settings</lm-menu-item>
              <lm-menu-item href="#menu-help">Help</lm-menu-item>
            </lm-menu>
          </lm-menu-item>
          <lm-menu-item href="#menu-archive" disabled>Archive</lm-menu-item>
        </lm-menu>
        <lm-menu presentation="sheet" aria-label="Sheet actions">
          <lm-button slot="trigger" variant="ghost">Sheet menu</lm-button>
          <lm-menu-item href="#menu-sheet-one">First action</lm-menu-item>
          <lm-menu-item href="#menu-sheet-two">Second action</lm-menu-item>
        </lm-menu>
      </div>
    </section>

    <section class="section" data-page="context-menu">
      <h2>Context menu</h2>
      <div class="demo-controls">
        <lm-select id="context-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="context-placement" label="Placement" value="bottom-start">
          <option value="bottom-start">bottom-start</option>
          <option value="right-start">right-start</option>
          <option value="left-start">left-start</option>
          <option value="top-start">top-start</option>
        </lm-select>
        <lm-select id="context-submenu" label="Submenu levels" value="one">
          <option value="none">None</option>
          <option value="one">One level</option>
          <option value="two">Two levels</option>
        </lm-select>
        <lm-select id="context-disabled" label="Disabled items" value="one">
          <option value="none">No disabled item</option>
          <option value="one">Archive disabled</option>
        </lm-select>
      </div>
      <p id="context-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <p class="muted">Right-click anywhere inside the zone to open the menu at the pointer.</p>
      <div id="context-zone" class="context-zone" tabindex="0">
        Right-click in this area
      </div>
      <lm-menu id="context-menu" aria-label="Context actions">
        <lm-menu-item>Duplicate</lm-menu-item>
        <lm-menu-item>
          Arrange
          <lm-menu slot="submenu" placement="right-start" aria-label="Arrange actions">
            <lm-menu-item>Bring to front</lm-menu-item>
            <lm-menu-item>Bring forward</lm-menu-item>
            <lm-menu-item>Send backward</lm-menu-item>
            <lm-menu-item>Send to back</lm-menu-item>
            <lm-menu-item>Align left</lm-menu-item>
            <lm-menu-item>Align center</lm-menu-item>
            <lm-menu-item>Align right</lm-menu-item>
            <lm-menu-item>Distribute evenly</lm-menu-item>
          </lm-menu>
        </lm-menu-item>
        <lm-menu-item>Rename</lm-menu-item>
        <lm-menu-item disabled>Archive</lm-menu-item>
      </lm-menu>
    </section>

    <section class="section" data-page="floating-window">
      <h2>Floating window</h2>
      <div class="row">
        <lm-button id="open-window">Open inspector</lm-button>
        <lm-button id="open-console-window" variant="outline">Open console</lm-button>
        <lm-button id="open-panel-window" variant="ghost">Open panel window</lm-button>
        <lm-button id="open-tabs-window" variant="ghost">Open tabs window</lm-button>
      </div>
      <lm-window id="demo-window" width="360" height="240">
        <span slot="header" class="window-heading">
          <lm-icon name="search"></lm-icon>
          Inspector
        </span>
        <lm-button slot="actions" size="sm" variant="ghost">Pin</lm-button>
        <p>Drag the header to move the window.</p>
        <p>Resize it from any edge or corner. Minimize both windows to see them stack.</p>
      </lm-window>
      <lm-window id="demo-console" heading="Console" width="320" height="200">
        <span slot="header" class="window-heading">
          <lm-icon name="info"></lm-icon>
          Console
        </span>
        <p>Minimized windows dock at the bottom and stack horizontally.</p>
      </lm-window>
    </section>

    <section class="section" data-page="dialog">
      <h2>Dialog</h2>
      <div class="row">
        <lm-button id="open-dialog">Open dialog</lm-button>
        <lm-button id="open-task" variant="outline">Task dialog</lm-button>
        <lm-button id="open-fullscreen" variant="ghost">Fullscreen dialog</lm-button>
      </div>
      <lm-dialog id="demo-dialog" label="Delete account">
        <p>This action cannot be undone. The account and its data will be removed.</p>
        <lm-button slot="footer" id="cancel-dialog" variant="ghost">Cancel</lm-button>
        <lm-button slot="footer" id="confirm-dialog" tone="danger">Delete</lm-button>
      </lm-dialog>
      <lm-dialog id="task-dialog" layout="task" label="Edit account">
        <div class="fields">
          <lm-input label="Name" name="dialog-name" value="Ada Lovelace"></lm-input>
          <lm-input label="Email" name="dialog-email" type="email" value="ada@example.com"></lm-input>
        </div>
        <lm-button slot="footer" id="cancel-task" variant="ghost">Cancel</lm-button>
        <lm-button slot="footer" id="save-task">Save</lm-button>
      </lm-dialog>
      <lm-dialog id="fullscreen-dialog" layout="fullscreen" label="Filters">
        <div class="fields">
          <lm-switch label="Only active"></lm-switch>
          <lm-switch label="Include archived"></lm-switch>
        </div>
        <lm-button slot="footer" id="close-fullscreen">Close</lm-button>
      </lm-dialog>
    </section>

    <section class="section" data-page="drawer">
      <h2>Drawer</h2>
      <div class="row">
        <lm-button id="open-drawer">Open drawer</lm-button>
        <lm-button id="open-drawer-top" variant="outline">Top drawer</lm-button>
        <lm-button id="open-bottom-sheet" variant="ghost">Bottom sheet</lm-button>
      </div>
      <lm-drawer id="demo-drawer" label="Filters" placement="end">
        <div class="fields">
          <lm-switch label="Only active"></lm-switch>
          <lm-switch label="Include archived"></lm-switch>
        </div>
        <lm-button slot="footer" id="cancel-drawer" variant="ghost">Cancel</lm-button>
        <lm-button slot="footer" id="apply-drawer">Apply</lm-button>
      </lm-drawer>
      <lm-drawer id="top-drawer" label="Details" placement="top" size="lg">
        <p>Details slide from the top edge.</p>
        <lm-button slot="footer" id="close-top-drawer">Close</lm-button>
      </lm-drawer>
      <lm-drawer id="bottom-sheet" label="Details" placement="bottom">
        <p>Bottom sheets grow with their content up to the maximum height.</p>
      </lm-drawer>
    </section>

    <section class="section" data-page="toast">
      <h2>Toast</h2>
      <div class="row">
        <lm-button id="toast-success">Show success</lm-button>
        <lm-button id="toast-danger" variant="outline">Persistent danger</lm-button>
        <lm-button id="toast-action" variant="ghost">With action</lm-button>
        <lm-button id="toast-rich" variant="outline">Rich content</lm-button>
      </div>
      <lm-toast id="toasts" position="bottom-end"></lm-toast>
    </section>

    <section class="section" data-page="tooltip">
      <h2>Tooltip</h2>
      <div class="row">
        <lm-tooltip content="Copies the link">
          <lm-button variant="ghost">Copy</lm-button>
        </lm-tooltip>
        <lm-tooltip content="Saved at 10:42" placement="bottom" open-delay="300">
          <lm-button variant="outline">Status</lm-button>
        </lm-tooltip>
        <lm-tooltip content="More information" trigger="click">
          <lm-button variant="ghost">Info</lm-button>
        </lm-tooltip>
        <lm-tooltip placement="right">
          <lm-button variant="plain">Rich</lm-button>
          <span slot="content"><strong>Saved</strong> at 10:42</span>
        </lm-tooltip>
      </div>
    </section>

    <section class="section" data-page="router">
      <h2>Router</h2>
      <router-demo></router-demo>
    </section>

    <section class="section" data-page="icon">
      <h2>Icon</h2>
      <div class="demo-controls">
        <lm-select id="icon-name" label="Name" value="search">
          <option value="search">search</option>
          <option value="check">check</option>
          <option value="chevron-down">chevron-down</option>
          <option value="chevron-left">chevron-left</option>
          <option value="chevron-right">chevron-right</option>
          <option value="plus">plus</option>
          <option value="x">x</option>
        </lm-select>
        <lm-select id="icon-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="icon-flip" label="Flip" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="icon-label" label="Accessible name" value="auto">
          <option value="auto">Icon name</option>
          <option value="none">None (decorative)</option>
          <option value="custom">Custom: Search</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-icon id="icon-demo" name="search" size="md" label="Search"></lm-icon>
        <span id="icon-status" class="muted"></span>
      </div>
    </section>

    <section class="section" data-page="spinner">
      <h2>Spinner</h2>
      <div class="demo-controls">
        <lm-select id="spinner-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="spinner-label" label="Status message" value="default">
          <option value="default">Default (localized Loading)</option>
          <option value="Loading accounts">Loading accounts</option>
          <option value="Saving changes">Saving changes</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-spinner id="spinner-demo"></lm-spinner>
        <span id="spinner-status" class="muted"></span>
      </div>
    </section>

    <section class="section" data-page="primitives">
      <h2>Primitives</h2>
      <div class="row">
        <lm-icon name="search" label="Search"></lm-icon>
        <lm-icon name="check" label="Saved"></lm-icon>
        <lm-icon name="chevron-down"></lm-icon>
        <lm-spinner size="sm" label="Loading"></lm-spinner>
        <lm-spinner label="Loading"></lm-spinner>
        <lm-button>
          <lm-icon slot="icon-start" name="plus"></lm-icon>
          Add account
        </lm-button>
      </div>
    </section>

    <section class="section" data-page="field-form">
      <h2>Configuration · Field</h2>
      <div class="demo-controls">
        <lm-select id="field-label" label="Label" value="Email">
          <option value="Email">Email</option>
          <option value="Company">Company</option>
        </lm-select>
        <lm-select id="field-help" label="Help text" value="We never share it.">
          <option value="We never share it.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="field-error" label="Error message" value="Enter a valid email.">
          <option value="Enter a valid email.">Error message</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="field-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="field-invalid" label="Invalid" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="field-inline" label="Inline label" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-field id="field-demo" label="Email" help-text="We never share it." required>
          <input type="email" name="email-field" aria-label="Email" />
        </lm-field>
      </div>
      <p id="field-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Configuration · Form</h2>
      <div class="demo-controls">
        <lm-select id="form-novalidate" label="Novalidate" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="form-method" label="Method" value="">
          <option value="">Default (GET)</option>
          <option value="post">POST</option>
        </lm-select>
        <lm-select id="form-action" label="Action" value="">
          <option value="">None</option>
          <option value="/save">/save</option>
        </lm-select>
      </div>
      <lm-form id="form-demo" class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-field label="Nickname" help-text="Required for the submit test.">
          <input id="form-nickname" name="nickname" required value="ada" aria-label="Nickname" />
        </lm-field>
        <div class="row">
          <button type="submit">Submit</button>
          <button type="reset">Reset</button>
          <button id="form-validity" type="button">Report validity</button>
        </div>
      </lm-form>
      <p id="form-status" class="muted">Submit is prevented so the page stays in place.</p>
    </section>

    <section class="section" data-page="input">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="input-type" label="Type" value="email">
          <option value="text">Text</option>
          <option value="email">Email</option>
          <option value="password">Password</option>
          <option value="search">Search</option>
          <option value="tel">Tel</option>
          <option value="url">URL</option>
          <option value="number">Number</option>
        </lm-select>
        <lm-select id="input-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="input-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="readonly">Read only</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="input-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="input-help" label="Help text" value="We never share it.">
          <option value="We never share it.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="input-placeholder" label="Placeholder" value="you@example.com">
          <option value="you@example.com">you@example.com</option>
          <option value="Type a value">Type a value</option>
        </lm-select>
        <lm-select id="input-value" label="Value" value="">
          <option value="">Empty</option>
          <option value="Ada Lovelace">Ada Lovelace</option>
          <option value="42">42</option>
          <option value="not-an-email">not-an-email</option>
        </lm-select>
        <lm-select id="input-autocomplete" label="Autocomplete" value="">
          <option value="">None</option>
          <option value="email">email</option>
          <option value="off">off</option>
        </lm-select>
        <lm-select id="input-inputmode" label="Input mode" value="">
          <option value="">None</option>
          <option value="email">email</option>
          <option value="numeric">numeric</option>
          <option value="tel">tel</option>
        </lm-select>
        <lm-select id="input-pattern" label="Pattern" value="">
          <option value="">None</option>
          <option value="[A-Za-z]+">Letters</option>
          <option value="[0-9]+">Digits</option>
        </lm-select>
        <lm-select id="input-numeric" label="Numeric constraints" value="none">
          <option value="none">None</option>
          <option value="0-10-1">0–10, step 1</option>
          <option value="1-5-0.5">1–5, step 0.5</option>
        </lm-select>
        <lm-select id="input-length" label="Length" value="none">
          <option value="none">None</option>
          <option value="3-20">3–20</option>
          <option value="5-10">5–10</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-input id="input-demo" label="Email" name="email" type="email"></lm-input>
      </div>
      <p id="input-status" class="muted"></p>
    </section>

    <section class="section" data-page="phone-input">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="phone-country" label="Country" value="ES">
          <option value="ES">Spain (+34)</option>
          <option value="US">United States (+1)</option>
          <option value="FR">France (+33)</option>
          <option value="DE">Germany (+49)</option>
          <option value="JP">Japan (+81)</option>
          <option value="BR">Brazil (+55)</option>
          <option value="MX">Mexico (+52)</option>
        </lm-select>
        <lm-select id="phone-format" label="Format" value="national">
          <option value="national">National</option>
          <option value="international">International</option>
        </lm-select>
        <lm-select id="phone-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="phone-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="readonly">Read only</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="phone-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="phone-value" label="Value" value="">
          <option value="">Empty</option>
          <option value="+34600123456">+34 600 123 456</option>
          <option value="+12025550173">+1 202 555 0173</option>
        </lm-select>
        <lm-select id="phone-help" label="Help text" value="Include the country code.">
          <option value="Include the country code.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="phone-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="600 123 456">600 123 456</option>
        </lm-select>
        <lm-select id="phone-autocomplete" label="Autocomplete" value="tel">
          <option value="tel">tel</option>
          <option value="off">off</option>
        </lm-select>
        <lm-select id="phone-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Use a valid phone number.">Custom error</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-phone-input id="phone-demo" label="Phone" name="phone" country="ES"></lm-phone-input>
      </div>
      <p id="phone-status" class="muted"></p>
      <p class="muted">
        Open the country trigger to check the virtualized single-line list and typeahead. Type a
        national number, then blur or press Enter to normalize it to E.164.
      </p>
    </section>

    <section class="section" data-page="textarea">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="textarea-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="textarea-resize" label="Resize" value="vertical">
          <option value="none">None</option>
          <option value="vertical">Vertical</option>
          <option value="horizontal">Horizontal</option>
          <option value="both">Both</option>
        </lm-select>
        <lm-select id="textarea-rows" label="Rows" value="3">
          <option value="2">2 rows</option>
          <option value="3">3 rows</option>
          <option value="6">6 rows</option>
        </lm-select>
        <lm-select id="textarea-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="readonly">Read only</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="textarea-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="textarea-help" label="Help text" value="Markdown is supported.">
          <option value="Markdown is supported.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="textarea-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Write a note…">Write a note…</option>
        </lm-select>
        <lm-select id="textarea-autocomplete" label="Autocomplete" value="">
          <option value="">None</option>
          <option value="off">off</option>
        </lm-select>
        <lm-select id="textarea-length" label="Length" value="none">
          <option value="none">None</option>
          <option value="3-20">3–20</option>
          <option value="5-10">5–10</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-textarea id="textarea-demo" label="Notes" name="notes"></lm-textarea>
      </div>
      <p id="textarea-status" class="muted"></p>
    </section>

    <section class="section" data-page="checkbox">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="checkbox-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="checkbox-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="indeterminate">Indeterminate</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="checkbox-checked" label="Checked" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="checkbox-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="checkbox-help" label="Help text" value="One email per week.">
          <option value="One email per week.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="checkbox-value" label="Value" value="on">
          <option value="on">on</option>
          <option value="subscribed">subscribed</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-checkbox id="checkbox-demo" label="Subscribe" name="newsletter"></lm-checkbox>
      </div>
      <p id="checkbox-status" class="muted"></p>
    </section>

    <section class="section" data-page="switch">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="switch-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="switch-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="switch-checked" label="Checked" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="switch-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="switch-help" label="Help text" value="You can change this later.">
          <option value="You can change this later.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="switch-value" label="Value" value="on">
          <option value="on">on</option>
          <option value="enabled">enabled</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-switch id="switch-demo" label="Notifications" name="notifications"></lm-switch>
      </div>
      <p id="switch-status" class="muted"></p>
    </section>

    <section class="section" data-page="radio-group">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="radio-orientation" label="Orientation" value="vertical">
          <option value="vertical">Vertical</option>
          <option value="horizontal">Horizontal</option>
        </lm-select>
        <lm-select id="radio-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="radio-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="radio-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="radio-value" label="Value" value="free">
          <option value="">None</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
        </lm-select>
        <lm-select id="radio-help" label="Help text" value="You can change this later.">
          <option value="You can change this later.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="radio-disabled-option" label="Disabled option" value="">
          <option value="">None</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
        </lm-select>
        <lm-select id="radio-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Select a plan to continue.">Custom error</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-radio-group id="radio-demo" label="Plan" name="plan">
          <lm-radio value="free">Free</lm-radio>
          <lm-radio value="pro">Pro</lm-radio>
          <lm-radio value="team">Team</lm-radio>
        </lm-radio-group>
      </div>
      <p id="radio-status" class="muted"></p>
    </section>

    <section class="section" data-page="select">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="select-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="select-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="select-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="select-required" label="Required" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="select-value" label="Value" value="free">
          <option value="">Placeholder</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
        </lm-select>
        <lm-select id="select-placeholder" label="Placeholder" value="Choose a plan">
          <option value="Choose a plan">Choose a plan</option>
          <option value="Select…">Select…</option>
        </lm-select>
        <lm-select id="select-help" label="Help text" value="You can change this later.">
          <option value="You can change this later.">Help text</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="select-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Select a plan to continue.">Custom error</option>
        </lm-select>
        <lm-select id="select-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-select id="select-demo" label="Plan" name="plan">
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="team">Team</option>
        </lm-select>
      </div>
      <p id="select-status" class="muted"></p>
      <div class="fields" style="margin-block-start: var(--lm-space-4)">
        <lm-select label="Contact" name="contact">
          <lm-option value="ada" label="Ada Lovelace">
            <span slot="label">Ada Lovelace</span>
            <span slot="description">ada@example.com</span>
          </lm-option>
          <lm-option value="grace" label="Grace Hopper">
            <span slot="label">Grace Hopper</span>
            <span slot="description">grace@example.com</span>
          </lm-option>
        </lm-select>
      </div>
    </section>

    <section class="section" data-page="slider">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="slider-min" label="Min" value="0">
          <option value="0">0</option>
          <option value="10">10</option>
        </lm-select>
        <lm-select id="slider-max" label="Max" value="100">
          <option value="100">100</option>
          <option value="10">10</option>
          <option value="11">11</option>
        </lm-select>
        <lm-select id="slider-step" label="Step" value="1">
          <option value="1">1</option>
          <option value="5">5</option>
          <option value="any">Any</option>
        </lm-select>
        <lm-select id="slider-levels" label="Levels" value="0">
          <option value="0">Off</option>
          <option value="5">5 levels</option>
          <option value="10">10 levels</option>
        </lm-select>
        <lm-select id="slider-sticky" label="Sticky points" value="none">
          <option value="none">None</option>
          <option value="0:3, 50:8, 100:3">0 / 50 / 100</option>
          <option value="0:2, 45:6, 100:2">0 / 45 / 100</option>
        </lm-select>
        <lm-select id="slider-show-value" label="Show value" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="slider-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="slider-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="slider-value" label="Value" value="50">
          <option value="0">0</option>
          <option value="50">50</option>
          <option value="100">100</option>
        </lm-select>
        <lm-select id="slider-help" label="Help text" value="none">
          <option value="none">None</option>
          <option value="Applies to the current output.">Help text</option>
        </lm-select>
        <lm-select id="slider-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Value out of range.">Custom error</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-slider id="slider-demo" label="Volume" name="volume"></lm-slider>
      </div>
      <p id="slider-status" class="muted"></p>
    </section>

    <section class="section" data-page="list">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="list-mode" label="Selection" value="single">
          <option value="none">None</option>
          <option value="single">Single</option>
          <option value="multiple">Multiple</option>
        </lm-select>
        <lm-select id="list-value" label="Value" value="inbox">
          <option value="">None</option>
          <option value="inbox">Inbox</option>
          <option value="sent">Sent</option>
          <option value="archive">Archive</option>
        </lm-select>
        <lm-select id="list-label" label="Accessible name" value="Folders">
          <option value="Folders">Folders</option>
          <option value="Recent files">Recent files</option>
        </lm-select>
        <lm-select id="list-disabled" label="Disabled item" value="archive">
          <option value="">None</option>
          <option value="archive">Archive</option>
        </lm-select>
        <lm-select id="list-content" label="Content" value="plain">
          <option value="plain">Plain labels</option>
          <option value="rich">Rich media + description</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 22rem">
        <lm-list id="list-demo" selection-mode="single" value="inbox" label="Folders">
          <lm-option value="inbox">Inbox</lm-option>
          <lm-option value="sent">Sent</lm-option>
          <lm-option value="archive">Archive</lm-option>
        </lm-list>
      </div>
      <p id="list-status" class="muted"></p>
    </section>

    <section class="section" data-page="tree">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="tree-mode" label="Selection" value="single">
          <option value="none">None</option>
          <option value="single">Single</option>
          <option value="multiple">Multiple</option>
        </lm-select>
        <lm-select id="tree-value" label="Value" value="index">
          <option value="">None</option>
          <option value="src">src</option>
          <option value="index">index.ts</option>
          <option value="readme">README.md</option>
          <option value="remote">Remote (lazy)</option>
        </lm-select>
        <lm-select id="tree-label" label="Accessible name" value="Files">
          <option value="Files">Files</option>
          <option value="Permissions">Permissions</option>
        </lm-select>
        <lm-select id="tree-expanded" label="Expand src" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="tree-disabled" label="Disabled node" value="">
          <option value="">None</option>
          <option value="readme">README.md</option>
          <option value="remote">Remote</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 22rem">
        <lm-tree id="tree-demo" selection-mode="single" value="index" label="Files">
          <lm-tree-item id="tree-src" value="src" label="src" expanded>
            <lm-tree-item value="index" label="index.ts"></lm-tree-item>
            <lm-tree-item value="styles" label="styles.css"></lm-tree-item>
          </lm-tree-item>
          <lm-tree-item value="readme" label="README.md"></lm-tree-item>
          <lm-tree-item id="tree-lazy" value="remote" label="Remote" has-children></lm-tree-item>
        </lm-tree>
      </div>
      <p id="tree-status" class="muted">Expand Remote once to append lazy children.</p>
    </section>

    <section class="section" data-page="table">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="table-rows" label="Rows" value="5">
          <option value="2">2 rows</option>
          <option value="5">5 rows</option>
        </lm-select>
        <lm-select id="table-sortable" label="Sortable headers" value="yes">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="table-sort" label="Sort" value="">
          <option value="">None</option>
          <option value="name:asc">Name ↑</option>
          <option value="name:desc">Name ↓</option>
          <option value="role:asc">Role ↑</option>
          <option value="role:desc">Role ↓</option>
        </lm-select>
        <lm-select id="table-striped" label="Striped" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="table-dense" label="Dense" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="table-sticky" label="Sticky header" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="table-state" label="State" value="rows">
          <option value="rows">Rows</option>
          <option value="empty">Empty state</option>
        </lm-select>
        <lm-select id="table-render" label="Name cell" value="plain">
          <option value="plain">Plain text</option>
          <option value="strong">Bold renderer</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-block-size: 14rem">
        <lm-table id="table-demo" caption="Team"></lm-table>
      </div>
      <p id="table-status" class="muted"></p>
    </section>

    <section class="section" data-page="card">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="card-variant" label="Variant" value="default">
          <option value="default">Default</option>
          <option value="elevated">Elevated</option>
          <option value="filled">Filled</option>
        </lm-select>
        <lm-select id="card-media" label="Media slot" value="none">
          <option value="none">None</option>
          <option value="image">Gradient</option>
        </lm-select>
        <lm-select id="card-header" label="Header slot" value="Account">
          <option value="Account">Account</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="card-footer" label="Footer slot" value="Active badge">
          <option value="Active badge">Badge</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 24rem">
        <lm-card id="card-demo"><p>Signed in as Ada Lovelace.</p></lm-card>
      </div>
      <p id="card-status" class="muted"></p>
    </section>

    <section class="section" data-page="empty-state">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="empty-heading" label="Heading" value="No results">
          <option value="No results">No results</option>
          <option value="No items">No items</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="empty-description" label="Description" value="Try another search.">
          <option value="Try another search.">Description</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="empty-compact" label="Compact" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="empty-actions" label="Actions slot" value="yes">
          <option value="yes">Button</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="empty-icon" label="Icon slot" value="none">
          <option value="none">None</option>
          <option value="search">search</option>
          <option value="info">info</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-empty-state
          id="empty-demo"
          heading="No results"
          description="Try another search."
        ></lm-empty-state>
      </div>
      <p id="empty-status" class="muted"></p>
    </section>

    <section class="section" data-page="skeleton">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="skeleton-variant" label="Variant" value="text">
          <option value="text">Text</option>
          <option value="rect">Rect</option>
          <option value="circle">Circle</option>
        </lm-select>
        <lm-select id="skeleton-animation" label="Animation" value="none">
          <option value="none">None</option>
          <option value="shimmer">Shimmer</option>
          <option value="pulse">Pulse</option>
        </lm-select>
        <lm-select id="skeleton-direction" label="Direction" value="column">
          <option value="column">Column</option>
          <option value="row">Row</option>
        </lm-select>
        <lm-select id="skeleton-count" label="Count" value="3">
          <option value="1">1</option>
          <option value="3">3</option>
          <option value="5">5</option>
        </lm-select>
        <lm-select id="skeleton-size" label="Shape size" value="3rem">
          <option value="3rem">3 rem</option>
          <option value="5rem">5 rem</option>
        </lm-select>
        <lm-select id="skeleton-label" label="Accessible name" value="none">
          <option value="none">None (decorative)</option>
          <option value="Loading content">Loading content</option>
        </lm-select>
        <lm-select id="skeleton-radius" label="Radius" value="">
          <option value="">Default</option>
          <option value="1rem">1 rem</option>
          <option value="999px">Full</option>
        </lm-select>
        <lm-select id="skeleton-aspect" label="Aspect ratio" value="">
          <option value="">None</option>
          <option value="16 / 9">16 / 9</option>
          <option value="1 / 1">1 / 1</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-skeleton id="skeleton-demo" lines="3"></lm-skeleton>
      </div>
      <p id="skeleton-status" class="muted"></p>
    </section>

    <section class="section" data-page="alert">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="alert-tone" label="Tone" value="success">
          <option value="neutral">Neutral</option>
          <option value="primary">Primary</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="alert-heading" label="Heading" value="Saved">
          <option value="Saved">Saved</option>
          <option value="Quota almost reached">Quota</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="alert-dismissible" label="Dismissible" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="alert-open" label="Open" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="alert-actions" label="Actions slot" value="none">
          <option value="none">None</option>
          <option value="button">Button</option>
        </lm-select>
        <lm-select id="alert-icon" label="Icon slot" value="none">
          <option value="none">None</option>
          <option value="check">check</option>
          <option value="info">info</option>
          <option value="triangle-alert">triangle-alert</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-alert id="alert-demo" tone="success" heading="Saved">Your changes are live.</lm-alert>
      </div>
      <p id="alert-status" class="muted"></p>
    </section>

    <section class="section" data-page="progress">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="progress-type" label="Type" value="linear">
          <option value="linear">Linear</option>
          <option value="circular">Circular</option>
        </lm-select>
        <lm-select id="progress-tone" label="Tone" value="primary">
          <option value="primary">Primary</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="progress-value" label="Value" value="40">
          <option value="0">0</option>
          <option value="40">40</option>
          <option value="100">100</option>
        </lm-select>
        <lm-select id="progress-max" label="Max" value="100">
          <option value="100">100</option>
          <option value="200">200</option>
        </lm-select>
        <lm-select id="progress-indeterminate" label="Indeterminate" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="progress-show-value" label="Show value" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="progress-label" label="Accessible name" value="Upload">
          <option value="Upload">Upload</option>
          <option value="Saving changes">Saving changes</option>
          <option value="Storage">Storage</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 20rem">
        <lm-progress id="progress-demo" label="Upload" value="40"></lm-progress>
      </div>
      <p id="progress-status" class="muted"></p>
    </section>

    <section class="section" data-page="format-number">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="number-value" label="Value" value="1234.5">
          <option value="1234.5">1234.5</option>
          <option value="12.5">12.5</option>
          <option value="0.25">0.25</option>
          <option value="1234567.891">1234567.891</option>
        </lm-select>
        <lm-select id="number-type" label="Type" value="decimal">
          <option value="decimal">Decimal</option>
          <option value="percent">Percent</option>
          <option value="currency">Currency</option>
        </lm-select>
        <lm-select id="number-currency" label="Currency" value="EUR">
          <option value="EUR">EUR</option>
          <option value="USD">USD</option>
          <option value="JPY">JPY</option>
        </lm-select>
        <lm-select id="number-currency-display" label="Currency display" value="symbol">
          <option value="symbol">Symbol</option>
          <option value="narrowSymbol">Narrow symbol</option>
          <option value="code">Code</option>
          <option value="name">Name</option>
        </lm-select>
        <lm-select id="number-fraction" label="Fraction digits" value="">
          <option value="">Locale default</option>
          <option value="0">0</option>
          <option value="2">2</option>
          <option value="3">3</option>
        </lm-select>
        <lm-select id="number-grouping" label="Grouping" value="yes">
          <option value="yes">Grouped</option>
          <option value="no">No grouping</option>
        </lm-select>
        <lm-select id="number-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
          <option value="de-DE">de-DE</option>
        </lm-select>
        <lm-select id="number-min-integer" label="Min integer digits" value="">
          <option value="">Locale default</option>
          <option value="2">2</option>
          <option value="4">4</option>
        </lm-select>
      </div>
      <p id="number-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-format-number id="number-demo" value="1234.5"></lm-format-number>
    </section>

    <section class="section" data-page="format-bytes">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="bytes-value" label="Value" value="1536">
          <option value="1536">1536</option>
          <option value="1500">1500</option>
          <option value="1048576">1 048 576</option>
          <option value="1234567890">1 234 567 890</option>
        </lm-select>
        <lm-select id="bytes-unit" label="Unit" value="byte">
          <option value="byte">Byte</option>
          <option value="bit">Bit</option>
        </lm-select>
        <lm-select id="bytes-display" label="Display" value="short">
          <option value="short">Short</option>
          <option value="long">Long</option>
          <option value="narrow">Narrow</option>
        </lm-select>
        <lm-select id="bytes-fraction" label="Max fraction digits" value="1">
          <option value="0">0</option>
          <option value="1">1</option>
          <option value="2">2</option>
        </lm-select>
        <lm-select id="bytes-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
        </lm-select>
      </div>
      <p id="bytes-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-format-bytes id="bytes-demo" value="1536"></lm-format-bytes>
    </section>

    <section class="section" data-page="format-date">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="date-value" label="Date" value="2024-03-05T12:00:00Z">
          <option value="2024-03-05T12:00:00Z">2024-03-05T12:00:00Z</option>
          <option value="2026-12-11T09:30:00Z">2026-12-11T09:30:00Z</option>
          <option value="invalid">Invalid date</option>
        </lm-select>
        <lm-select id="date-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
          <option value="de-DE">de-DE</option>
        </lm-select>
        <lm-select id="date-timezone" label="Time zone" value="UTC">
          <option value="UTC">UTC</option>
          <option value="America/New_York">America/New_York</option>
          <option value="Europe/Madrid">Europe/Madrid</option>
        </lm-select>
        <lm-select id="date-weekday" label="Weekday" value="">
          <option value="">None</option>
          <option value="short">Short</option>
          <option value="long">Long</option>
        </lm-select>
        <lm-select id="date-month" label="Month" value="numeric">
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
          <option value="short">Short</option>
          <option value="long">Long</option>
        </lm-select>
        <lm-select id="date-day" label="Day" value="numeric">
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-year" label="Year" value="numeric">
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-hour" label="Hour" value="">
          <option value="">None</option>
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-minute" label="Minute" value="">
          <option value="">None</option>
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-second" label="Second" value="">
          <option value="">None</option>
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-era" label="Era" value="">
          <option value="">None</option>
          <option value="short">Short</option>
          <option value="long">Long</option>
        </lm-select>
        <lm-select id="date-hour-format" label="Hour format" value="auto">
          <option value="auto">Auto</option>
          <option value="12">12 h</option>
          <option value="24">24 h</option>
        </lm-select>
        <lm-select id="date-zone-name" label="Time zone name" value="">
          <option value="">None</option>
          <option value="short">Short</option>
          <option value="long">Long</option>
        </lm-select>
      </div>
      <p id="date-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-format-date id="date-demo" date="2024-03-05T12:00:00Z" time-zone="UTC"></lm-format-date>
    </section>

    <section class="section" data-page="format-relative">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="relative-date" label="Date" value="minutes">
          <option value="minutes">3 minutes ago</option>
          <option value="days">3 days ago</option>
          <option value="months">2 months ago</option>
          <option value="years">1 year ago</option>
          <option value="future">In 2 days</option>
          <option value="invalid">Invalid date</option>
        </lm-select>
        <lm-select id="relative-format" label="Format" value="long">
          <option value="long">Long</option>
          <option value="short">Short</option>
          <option value="narrow">Narrow</option>
        </lm-select>
        <lm-select id="relative-numeric" label="Numeric" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
        </lm-select>
        <lm-select id="relative-sync" label="Sync every minute" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="relative-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
        </lm-select>
      </div>
      <p id="relative-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-relative-time id="relative-demo"></lm-relative-time>
    </section>

    <section class="section" data-page="format-phone">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="phone-format-value" label="Value" value="+34 600 123 456">
          <option value="+34 600 123 456">+34 600 123 456</option>
          <option value="+1 202 555 0173">+1 202 555 0173</option>
          <option value="600 123 456">600 123 456 (national)</option>
          <option value="not a phone">Not a phone</option>
        </lm-select>
        <lm-select id="phone-format-country" label="Default country" value="">
          <option value="">None</option>
          <option value="ES">Spain</option>
          <option value="US">United States</option>
          <option value="FR">France</option>
        </lm-select>
        <lm-select id="phone-format-format" label="Format" value="national">
          <option value="national">National</option>
          <option value="international">International</option>
          <option value="e164">E.164</option>
          <option value="rfc3966">RFC 3966</option>
        </lm-select>
      </div>
      <p id="phone-format-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-format-phone id="phone-format-demo" value="+34 600 123 456"></lm-format-phone>
    </section>

    <section class="section" data-page="layout-primitives">
      <h2>Column</h2>
      <div class="demo-controls">
        <lm-select id="column-gap" label="Gap" value="md">
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="column-align" label="Align" value="stretch">
          <option value="start">Start</option>
          <option value="center">Center</option>
          <option value="end">End</option>
          <option value="stretch">Stretch</option>
        </lm-select>
        <lm-select id="column-justify" label="Justify" value="start">
          <option value="start">Start</option>
          <option value="center">Center</option>
          <option value="end">End</option>
          <option value="between">Between</option>
          <option value="around">Around</option>
          <option value="evenly">Evenly</option>
        </lm-select>
        <lm-select id="column-container" label="Container" value="inline-size">
          <option value="inline-size">Inline size</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <lm-column
        id="column-demo"
        gap="md"
        style="margin-block-start: var(--lm-space-3); min-block-size: 8rem"
      >
        <div class="demo-item">One</div>
        <div class="demo-item">Two</div>
        <div class="demo-item">Three</div>
      </lm-column>
      <p id="column-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Row</h2>
      <div class="demo-controls">
        <lm-select id="row-gap" label="Gap" value="md">
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="row-align" label="Align" value="center">
          <option value="start">Start</option>
          <option value="center">Center</option>
          <option value="end">End</option>
          <option value="stretch">Stretch</option>
        </lm-select>
        <lm-select id="row-justify" label="Justify" value="start">
          <option value="start">Start</option>
          <option value="center">Center</option>
          <option value="end">End</option>
          <option value="between">Between</option>
          <option value="around">Around</option>
          <option value="evenly">Evenly</option>
        </lm-select>
        <lm-select id="row-container" label="Container" value="inline-size">
          <option value="inline-size">Inline size</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <lm-row id="row-demo" gap="md" style="margin-block-start: var(--lm-space-3)">
        <div class="demo-item">One</div>
        <div class="demo-item">Two</div>
        <div class="demo-item">Three</div>
      </lm-row>
      <p id="row-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Grid</h2>
      <div class="demo-controls">
        <lm-select id="grid-gap" label="Gap" value="md">
          <option value="none">None</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="grid-columns" label="Columns" value="0">
          <option value="0">Auto-fit</option>
          <option value="2">2</option>
          <option value="3">3</option>
        </lm-select>
        <lm-select id="grid-min" label="Min width" value="8rem">
          <option value="6rem">6 rem</option>
          <option value="8rem">8 rem</option>
          <option value="12rem">12 rem</option>
        </lm-select>
        <lm-select id="grid-container" label="Container" value="inline-size">
          <option value="inline-size">Inline size</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <lm-grid id="grid-demo" gap="md" min="8rem" style="margin-block-start: var(--lm-space-3)">
        <div class="demo-item">One</div>
        <div class="demo-item">Two</div>
        <div class="demo-item">Three</div>
        <div class="demo-item">Four</div>
      </lm-grid>
      <p id="grid-status" class="muted"></p>
    </section>

    <section class="section" data-page="page-grid">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="page-grid-gap" label="Gap" value="">
          <option value="">Mode default</option>
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="page-grid-span-main" label="Main span" value="8">
          <option value="4">4</option>
          <option value="6">6</option>
          <option value="8">8</option>
          <option value="12">12</option>
        </lm-select>
        <lm-select id="page-grid-span-aside" label="Aside span" value="4">
          <option value="4">4</option>
          <option value="6">6</option>
          <option value="8">8</option>
        </lm-select>
        <lm-select id="page-grid-container" label="Container" value="inline-size">
          <option value="inline-size">Inline size</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <div class="demo-page-grid" style="margin-block-start: var(--lm-space-3)">
        <lm-page-grid id="page-grid-demo">
          <div id="page-grid-main" class="demo-item" data-span="8">Main · span 8</div>
          <div id="page-grid-aside" class="demo-item" data-span="4">Aside · span 4</div>
          <div class="demo-item" data-span="4">Card · span 4</div>
          <div class="demo-item" data-span="4">Card · span 4</div>
          <div class="demo-item" data-span="4">Card · span 4</div>
        </lm-page-grid>
      </div>
      <p id="page-grid-status" class="muted">Use the viewport control in the toolbar to change mode.</p>
    </section>

    <section class="section" data-page="breadcrumb">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="breadcrumb-label" label="Landmark name" value="Breadcrumb">
          <option value="Breadcrumb">Breadcrumb</option>
          <option value="Page path">Page path</option>
        </lm-select>
        <lm-select id="breadcrumb-separator" label="Separator" value="›">
          <option value="›">Chevron</option>
          <option value="/">Slash</option>
          <option value="·">Dot</option>
        </lm-select>
        <lm-select id="breadcrumb-auto-current" label="Auto current" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="breadcrumb-item-separator" label="Item separator" value="">
          <option value="">Default</option>
          <option value="/">Slash</option>
          <option value="·">Dot</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-breadcrumb id="breadcrumb-demo" label="Breadcrumb">
          <lm-breadcrumb-item href="#/">Home</lm-breadcrumb-item>
          <lm-breadcrumb-item id="breadcrumb-library" href="#/library">Library</lm-breadcrumb-item>
          <lm-breadcrumb-item>Data</lm-breadcrumb-item>
        </lm-breadcrumb>
      </div>
      <p id="breadcrumb-status" class="muted"></p>
    </section>

    <section class="section" data-page="pagination">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="pagination-page" label="Page" value="6">
          <option value="1">1</option>
          <option value="6">6</option>
          <option value="12">12</option>
          <option value="99">99 (clamped)</option>
        </lm-select>
        <lm-select id="pagination-total" label="Total" value="12">
          <option value="5">5</option>
          <option value="12">12</option>
          <option value="40">40</option>
        </lm-select>
        <lm-select id="pagination-siblings" label="Siblings" value="1">
          <option value="0">0</option>
          <option value="1">1</option>
          <option value="2">2</option>
        </lm-select>
        <lm-select id="pagination-boundary" label="Boundary" value="1">
          <option value="0">0</option>
          <option value="1">1</option>
          <option value="2">2</option>
        </lm-select>
        <lm-select id="pagination-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="pagination-label" label="Landmark name" value="Pages">
          <option value="Pages">Pages</option>
          <option value="Results pages">Results pages</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-pagination id="pagination-config-demo" total="12" page="6"></lm-pagination>
      </div>
      <p id="pagination-config-status" class="muted"></p>
    </section>

    <section class="section" data-page="accordion">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="accordion-multiple" label="Multiple" value="no">
          <option value="no">One open</option>
          <option value="yes">Several open</option>
        </lm-select>
        <lm-select id="accordion-open" label="Open item" value="shipping">
          <option value="">None</option>
          <option value="shipping">Shipping</option>
          <option value="returns">Returns</option>
        </lm-select>
        <lm-select id="accordion-disabled" label="Disabled item" value="">
          <option value="">None</option>
          <option value="support">Support</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-accordion id="accordion-demo">
          <lm-details id="details-shipping" label="Shipping" open>
            <p>Orders ship in 2–3 business days.</p>
          </lm-details>
          <lm-details id="details-returns" label="Returns">
            <p>Return within 30 days.</p>
          </lm-details>
          <lm-details id="details-support" label="Support">
            <p>Contact support for help.</p>
          </lm-details>
        </lm-accordion>
      </div>
      <p id="accordion-status" class="muted"></p>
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

    <section class="section" data-page="popover">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="popover-trigger" label="Trigger" value="click">
          <option value="click">Click</option>
          <option value="manual">Manual</option>
        </lm-select>
        <lm-select id="popover-placement" label="Placement" value="bottom-start">
          <option value="bottom-start">bottom-start</option>
          <option value="top">top</option>
          <option value="right">right</option>
          <option value="left">left</option>
        </lm-select>
        <lm-select id="popover-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="popover-modal" label="Modal" value="auto">
          <option value="auto">Auto</option>
          <option value="true">Forced</option>
          <option value="false">Never</option>
        </lm-select>
        <lm-select id="popover-offset" label="Offset" value="8">
          <option value="0">0 px</option>
          <option value="8">8 px</option>
          <option value="16">16 px</option>
        </lm-select>
        <lm-select id="popover-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="popover-label" label="Accessible name" value="Filters">
          <option value="Filters">Filters</option>
          <option value="More options">More options</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-popover id="popover-config-demo">
          <lm-button slot="trigger" variant="outline">Filters</lm-button>
          <div class="fields">
            <lm-input label="Search" name="popover-config-search"></lm-input>
            <lm-button size="sm">Apply</lm-button>
          </div>
        </lm-popover>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <button id="popover-toggle" type="button">Toggle popover</button>
      </div>
      <p id="popover-status" class="muted"></p>
    </section>

    <section class="section" data-page="dialog">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="dialog-layout" label="Layout" value="dialog">
          <option value="dialog">Dialog</option>
          <option value="task">Task</option>
          <option value="fullscreen">Fullscreen</option>
        </lm-select>
        <lm-select id="dialog-label" label="Accessible name" value="Delete account">
          <option value="Delete account">Delete account</option>
          <option value="Confirm action">Confirm action</option>
        </lm-select>
        <lm-select id="dialog-dismissible" label="Dismissible" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="dialog-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-dialog id="dialog-config-demo" label="Delete account">
          <p>This action cannot be undone.</p>
          <lm-button slot="footer" id="dialog-config-cancel" variant="ghost">Cancel</lm-button>
          <lm-button slot="footer" id="dialog-config-confirm" tone="danger">Delete</lm-button>
        </lm-dialog>
      </div>
      <p id="dialog-status" class="muted"></p>
    </section>

    <section class="section" data-page="drawer">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="drawer-placement" label="Placement" value="end">
          <option value="start">Start</option>
          <option value="end">End</option>
          <option value="top">Top</option>
          <option value="bottom">Bottom sheet</option>
        </lm-select>
        <lm-select id="drawer-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="drawer-label" label="Accessible name" value="Filters">
          <option value="Filters">Filters</option>
          <option value="Details">Details</option>
        </lm-select>
        <lm-select id="drawer-dismissible" label="Dismissible" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="drawer-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-drawer id="drawer-config-demo" label="Filters" placement="end">
          <div class="fields">
            <lm-switch label="Only active"></lm-switch>
            <lm-switch label="Include archived"></lm-switch>
          </div>
          <lm-button slot="footer" id="drawer-config-close" variant="ghost">Close</lm-button>
        </lm-drawer>
      </div>
      <p id="drawer-status" class="muted"></p>
    </section>

    <section class="section" data-page="toast">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="toast-position" label="Position" value="bottom-end">
          <option value="top-start">top-start</option>
          <option value="top-center">top-center</option>
          <option value="top-end">top-end</option>
          <option value="bottom-start">bottom-start</option>
          <option value="bottom-center">bottom-center</option>
          <option value="bottom-end">bottom-end</option>
        </lm-select>
        <lm-select id="toast-max" label="Max visible" value="4">
          <option value="1">1</option>
          <option value="4">4</option>
          <option value="8">8</option>
        </lm-select>
        <lm-select id="toast-duration" label="Default duration" value="5000">
          <option value="1000">1 s</option>
          <option value="5000">5 s</option>
          <option value="0">Persistent</option>
        </lm-select>
        <lm-select id="toast-tone" label="Tone" value="success">
          <option value="neutral">Neutral</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="toast-dismissible" label="Dismissible" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="toast-config-action" label="Action" value="no">
          <option value="no">None</option>
          <option value="yes">Undo button</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <button id="toast-config-show" type="button">Show toast</button>
        <button id="toast-config-clear" type="button">Dismiss all</button>
      </div>
      <p id="toast-config-status" class="muted"></p>
    </section>

    <section class="section" data-page="tooltip">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="tooltip-content" label="Content" value="Copies the link">
          <option value="Copies the link">Copies the link</option>
          <option value="Saved at 10:42">Saved at 10:42</option>
        </lm-select>
        <lm-select id="tooltip-trigger" label="Trigger" value="hover">
          <option value="hover">Hover</option>
          <option value="focus">Focus</option>
          <option value="click">Click</option>
          <option value="manual">Manual</option>
        </lm-select>
        <lm-select id="tooltip-placement" label="Placement" value="top">
          <option value="top">Top</option>
          <option value="bottom">Bottom</option>
          <option value="right">Right</option>
          <option value="left">Left</option>
        </lm-select>
        <lm-select id="tooltip-open-delay" label="Open delay" value="150">
          <option value="0">0 ms</option>
          <option value="150">150 ms</option>
          <option value="300">300 ms</option>
        </lm-select>
        <lm-select id="tooltip-close-delay" label="Close delay" value="100">
          <option value="0">0 ms</option>
          <option value="100">100 ms</option>
          <option value="300">300 ms</option>
        </lm-select>
        <lm-select id="tooltip-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="tooltip-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-tooltip id="tooltip-config-demo" content="Copies the link">
          <lm-button variant="ghost">Copy</lm-button>
        </lm-tooltip>
      </div>
      <p id="tooltip-status" class="muted"></p>
    </section>

    <section class="section" data-page="floating-window">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="window-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
        <lm-select id="window-heading" label="Heading" value="Inspector">
          <option value="Inspector">Inspector</option>
          <option value="Console">Console</option>
          <option value="">None (aria-label)</option>
        </lm-select>
        <lm-select id="window-width" label="Width" value="360">
          <option value="280">280 px</option>
          <option value="360">360 px</option>
          <option value="480">480 px</option>
        </lm-select>
        <lm-select id="window-height" label="Height" value="240">
          <option value="180">180 px</option>
          <option value="240">240 px</option>
          <option value="320">320 px</option>
        </lm-select>
        <lm-select id="window-controls" label="Controls" value="all">
          <option value="all">All enabled</option>
          <option value="no-close">No close</option>
          <option value="no-resize">No resize</option>
          <option value="no-move">No move</option>
          <option value="fixed">Fixed panel</option>
        </lm-select>
        <lm-select id="window-no-header" label="No header" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="window-maximized" label="Maximized" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="window-minimized" label="Minimized" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <button id="window-center" type="button">Center window</button>
      </div>
      <p id="window-status" class="muted"></p>
      <lm-window id="window-config-demo" heading="Inspector" width="360" height="240">
        <p>Drag the header to move this window. Resize it from any edge or corner.</p>
      </lm-window>
    </section>

    <section class="section" data-page="pickers">
      <h2>Date picker</h2>
      <div class="demo-controls">
        <lm-select id="date-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="date-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="date-picker-value" label="Value" value="2026-12-09">
          <option value="">None</option>
          <option value="2026-12-09">2026-12-09</option>
          <option value="2027-01-31">2027-01-31</option>
        </lm-select>
        <lm-select id="date-picker-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
        </lm-select>
        <lm-select id="date-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="date-picker-constraints" label="Constraints" value="none">
          <option value="none">None</option>
          <option value="2026-12-01|2027-01-31">2026-12-01 → 2027-01-31</option>
        </lm-select>
        <lm-select id="date-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a date">Choose a date</option>
        </lm-select>
        <lm-select id="date-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Reports must be submitted before this date.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-date-picker id="date-picker-demo" label="Start date" name="start-date"></lm-date-picker>
      </div>
      <p id="date-picker-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Date range picker</h2>
      <div class="demo-controls">
        <lm-select id="range-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="range-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="range-picker-start" label="Start" value="2026-12-01">
          <option value="">None</option>
          <option value="2026-12-01">2026-12-01</option>
          <option value="2026-12-10">2026-12-10</option>
        </lm-select>
        <lm-select id="range-picker-end" label="End" value="2026-12-15">
          <option value="">None</option>
          <option value="2026-12-15">2026-12-15</option>
          <option value="2026-12-20">2026-12-20</option>
        </lm-select>
        <lm-select id="range-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="range-picker-constraints" label="Constraints" value="none">
          <option value="none">None</option>
          <option value="2026-01-01|2026-12-31">2026-01-01 → 2026-12-31</option>
        </lm-select>
        <lm-select id="range-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a period">Choose a period</option>
        </lm-select>
        <lm-select id="range-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Billing runs once a month.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-date-range-picker
          id="range-picker-demo"
          label="Reporting period"
          name="period"
        ></lm-date-range-picker>
      </div>
      <p id="range-picker-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Time picker</h2>
      <div class="demo-controls">
        <lm-select id="time-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="time-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="time-picker-precision" label="Precision" value="minute">
          <option value="hour">Hour</option>
          <option value="minute">Minute</option>
          <option value="second">Second</option>
        </lm-select>
        <lm-select id="time-picker-step" label="Step" value="15">
          <option value="5">5 min</option>
          <option value="15">15 min</option>
          <option value="30">30 min</option>
        </lm-select>
        <lm-select id="time-picker-hour-format" label="Hour format" value="auto">
          <option value="auto">Auto</option>
          <option value="12">12 h</option>
          <option value="24">24 h</option>
        </lm-select>
        <lm-select id="time-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="time-picker-constraints" label="Constraints" value="none">
          <option value="none">None</option>
          <option value="08:00|17:30">08:00 → 17:30</option>
        </lm-select>
        <lm-select id="time-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a time">Choose a time</option>
        </lm-select>
        <lm-select id="time-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Office hours are 9 to 17.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-time-picker id="time-picker-demo" label="Start time" name="start-time"></lm-time-picker>
      </div>
      <p id="time-picker-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Time zone picker</h2>
      <div class="demo-controls">
        <lm-select id="zone-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="zone-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="zone-picker-value" label="Value" value="Europe/Madrid">
          <option value="">None</option>
          <option value="Europe/Madrid">Europe/Madrid</option>
          <option value="America/New_York">America/New_York</option>
          <option value="Asia/Tokyo">Asia/Tokyo</option>
        </lm-select>
        <lm-select id="zone-picker-label-format" label="Label format" value="full">
          <option value="full">Full</option>
          <option value="city">City</option>
        </lm-select>
        <lm-select id="zone-picker-show-offset" label="Show offset" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="zone-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="zone-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a zone">Choose a zone</option>
        </lm-select>
        <lm-select id="zone-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Used to schedule meetings across teams.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-timezone-picker
          id="zone-picker-demo"
          label="Time zone"
          name="time-zone"
        ></lm-timezone-picker>
      </div>
      <p id="zone-picker-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Color picker</h2>
      <div class="demo-controls">
        <lm-select id="color-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="color-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="color-picker-format" label="Format" value="hex">
          <option value="hex">Hex</option>
          <option value="rgb">RGB</option>
          <option value="hsl">HSL</option>
        </lm-select>
        <lm-select id="color-picker-alpha" label="Alpha" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="color-picker-value" label="Value" value="#4666e0">
          <option value="#4666e0">#4666e0</option>
          <option value="#16a34a">#16a34a</option>
          <option value="#dc2626">#dc2626</option>
        </lm-select>
        <lm-select id="color-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="color-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a color">Choose a color</option>
        </lm-select>
        <lm-select id="color-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Used for primary actions and links.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-color-picker id="color-picker-demo" label="Brand color" name="brand"></lm-color-picker>
      </div>
      <p id="color-picker-status" class="muted"></p>
    </section>

    <section class="section" data-page="reorderable-list">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="reorder-count" label="Items" value="5">
          <option value="3">3 items</option>
          <option value="5">5 items</option>
          <option value="8">8 items</option>
        </lm-select>
        <lm-select id="reorder-preset" label="Order" value="default">
          <option value="default">Default</option>
          <option value="reverse">Reverse</option>
        </lm-select>
      </div>
      <p id="reorder-config-status" class="muted"></p>
    </section>

    <section class="section" data-page="router">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="router-path" label="Route" value="/">
          <option value="/">Home</option>
          <option value="/projects">Projects</option>
          <option value="/projects/42">Project 42</option>
          <option value="/missing">Missing</option>
        </lm-select>
      </div>
      <p id="router-status" class="muted">Use the select to navigate the router demo.</p>
    </section>

    <section class="section" data-page="primitives">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="primitives-icon" label="Icon" value="search">
          <option value="search">search</option>
          <option value="check">check</option>
          <option value="plus">plus</option>
        </lm-select>
        <lm-select id="primitives-icon-size" label="Icon size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="primitives-icon-label" label="Icon label" value="Search">
          <option value="Search">Search</option>
          <option value="none">None (decorative)</option>
        </lm-select>
        <lm-select id="primitives-spinner-size" label="Spinner size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="primitives-spinner-label" label="Spinner label" value="Loading">
          <option value="Loading">Loading</option>
          <option value="Saving changes">Saving changes</option>
        </lm-select>
        <lm-select id="primitives-button-variant" label="Button variant" value="solid">
          <option value="solid">Solid</option>
          <option value="outline">Outline</option>
          <option value="ghost">Ghost</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <div id="primitives-demo" class="row"></div>
      </div>
      <p id="primitives-status" class="muted"></p>
    </section>
`;

app.innerHTML = renderShell(demos);

const theme = document.querySelector<HTMLSelectElement>('#theme');
const viewport = document.querySelector<HTMLSelectElement>('#viewport');
const THEME_KEY = 'lm-playground-theme';
const VIEWPORT_KEY = 'lm-playground-viewport';

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in private browsing; the demo still works.
  }
}

function applyTheme(value: string): void {
  if (value === 'auto') delete document.documentElement.dataset.lmTheme;
  else document.documentElement.dataset.lmTheme = value;
  writeStorage(THEME_KEY, value);
}

const storedTheme = readStorage(THEME_KEY);
const initialTheme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'auto';
if (theme) theme.value = initialTheme;
applyTheme(initialTheme);

theme?.addEventListener('change', () => applyTheme(theme.value));

function applyViewport(mode: ViewportMode): void {
  const root = document.documentElement;
  root.dataset.viewportMode = mode;
  root.dataset.viewport = mode === 'auto' ? resolveViewport('auto', window.innerWidth) : mode;
}

const storedViewport = readStorage(VIEWPORT_KEY);
let viewportMode: ViewportMode =
  storedViewport === 'desktop' || storedViewport === 'tablet' || storedViewport === 'mobile'
    ? storedViewport
    : 'auto';
if (viewport) viewport.value = viewportMode;

viewport?.addEventListener('change', () => {
  viewportMode = viewport.value as ViewportMode;
  writeStorage(VIEWPORT_KEY, viewportMode);
  applyViewport(viewportMode);
});

window.addEventListener(
  'resize',
  () => {
    if (viewportMode === 'auto') applyViewport('auto');
  },
  { passive: true },
);

applyViewport(viewportMode);

const contextZone = document.querySelector<HTMLElement>('#context-zone');
contextZone?.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  contextMenu?.show({ x: event.clientX, y: event.clientY });
});
contextZone?.addEventListener('keydown', (event) => {
  if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return;
  event.preventDefault();
  const rect = contextZone.getBoundingClientRect();
  contextMenu?.show({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
});

const pagination = document.querySelector<HTMLElement>('#pagination-demo');
const paginationValue = document.querySelector<HTMLElement>('#pagination-value');
pagination?.addEventListener('lm-change', (event) => {
  const detail = (event as CustomEvent<{ page: number }>).detail;
  if (paginationValue) paginationValue.textContent = `Page ${detail.page} of 12`;
});

const dropzoneDemo = document.querySelector<LmDropzone>('#dropzone-demo');
const dropzoneAccept = document.querySelector<LmSelect>('#dropzone-accept');
const dropzoneMultiple = document.querySelector<LmSelect>('#dropzone-multiple');
const dropzoneMaxFiles = document.querySelector<LmSelect>('#dropzone-max-files');
const dropzoneMaxSize = document.querySelector<LmSelect>('#dropzone-max-size');
const dropzoneMinSize = document.querySelector<LmSelect>('#dropzone-min-size');
const dropzonePaste = document.querySelector<LmSelect>('#dropzone-paste');
const dropzoneDirectories = document.querySelector<LmSelect>('#dropzone-directories');
const dropzoneMaxDepth = document.querySelector<LmSelect>('#dropzone-max-depth');
const dropzoneDisabled = document.querySelector<LmSelect>('#dropzone-disabled');
const dropzoneLabel = document.querySelector<LmSelect>('#dropzone-label');
const dropzoneStatus = document.querySelector<HTMLElement>('#dropzone-status');

function updateDropzoneDemo(): void {
  if (!dropzoneDemo) return;
  dropzoneDemo.accept = dropzoneAccept?.value || '';
  dropzoneDemo.multiple = dropzoneMultiple?.value === 'yes';
  dropzoneDemo.maxFiles = dropzoneMaxFiles?.value ? Number(dropzoneMaxFiles.value) : undefined;
  dropzoneDemo.maxSize = dropzoneMaxSize?.value ? Number(dropzoneMaxSize.value) : undefined;
  dropzoneDemo.minSize = dropzoneMinSize?.value ? Number(dropzoneMinSize.value) : undefined;
  dropzoneDemo.paste = dropzonePaste?.value === 'yes';
  dropzoneDemo.directories = dropzoneDirectories?.value === 'yes';
  dropzoneDemo.maxDepth = dropzoneMaxDepth?.value ? Number(dropzoneMaxDepth.value) : undefined;
  dropzoneDemo.disabled = dropzoneDisabled?.value === 'yes';
  dropzoneDemo.label = dropzoneLabel?.value || 'Uploads';
  if (dropzoneStatus) {
    dropzoneStatus.textContent = `${dropzoneDemo.accept || 'any payload'} · ${
      dropzoneDemo.multiple ? 'multiple' : 'single'
    } · max ${dropzoneDemo.maxFiles ?? '∞'} files · ${
      dropzoneDemo.maxSize ?? '∞'
    } bytes · min ${dropzoneDemo.minSize ?? '0'} bytes · ${
      dropzoneDemo.paste ? 'paste on' : 'paste off'
    } · ${
      dropzoneDemo.directories
        ? `directories to depth ${dropzoneDemo.maxDepth ?? 4}`
        : 'no directories'
    } · ${dropzoneDemo.disabled ? 'disabled' : 'enabled'}`;
  }
}

for (const select of [
  dropzoneAccept,
  dropzoneMultiple,
  dropzoneMaxFiles,
  dropzoneMaxSize,
  dropzoneMinSize,
  dropzonePaste,
  dropzoneDirectories,
  dropzoneMaxDepth,
  dropzoneDisabled,
  dropzoneLabel,
]) {
  select?.addEventListener('lm-change', updateDropzoneDemo);
}
updateDropzoneDemo();

dropzoneDemo?.addEventListener('lm-drop', (event) => {
  const detail = (event as CustomEvent<{ accepted: boolean; files: File[] }>).detail;
  if (dropzoneStatus) {
    dropzoneStatus.textContent = `dropped ${detail.files.length} file(s) · accepted: ${detail.accepted}`;
  }
});

document.querySelector('#dropzone-simulate')?.addEventListener('click', () => {
  if (!dropzoneDemo) return;
  const file = new File(['demo'], 'sample.txt', { type: 'text/plain' });
  dropzoneDemo.dispatchEvent(
    new CustomEvent('lm-drop', {
      bubbles: true,
      composed: true,
      detail: { accepted: true, files: [file], rejected: [], payload: {} },
    }),
  );
});

const pickerDemo = document.querySelector<LmFilePicker>('#picker-demo');
const pickerAccept = document.querySelector<LmSelect>('#picker-accept');
const pickerMultiple = document.querySelector<LmSelect>('#picker-multiple');
const pickerMaxFiles = document.querySelector<LmSelect>('#picker-max-files');
const pickerMaxSize = document.querySelector<LmSelect>('#picker-max-size');
const pickerMaxTotal = document.querySelector<LmSelect>('#picker-max-total');
const pickerMinSize = document.querySelector<LmSelect>('#picker-min-size');
const pickerHelp = document.querySelector<LmSelect>('#picker-help');
const pickerError = document.querySelector<LmSelect>('#picker-error');
const pickerDropzone = document.querySelector<LmSelect>('#picker-dropzone');
const pickerDirectory = document.querySelector<LmSelect>('#picker-directory');
const pickerCapture = document.querySelector<LmSelect>('#picker-capture');
const pickerState = document.querySelector<LmSelect>('#picker-state');
const pickerStatus = document.querySelector<HTMLElement>('#picker-status');

function updatePickerDemo(): void {
  if (!pickerDemo) return;
  const state = pickerState?.value ?? 'normal';
  pickerDemo.accept = pickerAccept?.value || '';
  pickerDemo.multiple = pickerMultiple?.value === 'yes';
  pickerDemo.maxFiles = pickerMaxFiles?.value ? Number(pickerMaxFiles.value) : undefined;
  pickerDemo.maxSize = pickerMaxSize?.value ? Number(pickerMaxSize.value) : undefined;
  pickerDemo.maxTotalSize = pickerMaxTotal?.value ? Number(pickerMaxTotal.value) : undefined;
  pickerDemo.minSize = pickerMinSize?.value ? Number(pickerMinSize.value) : undefined;
  pickerDemo.helpText = pickerHelp?.value === 'none' ? '' : pickerHelp?.value || '';
  pickerDemo.errorMessage = pickerError?.value === 'none' ? '' : pickerError?.value || '';
  pickerDemo.dropzone = pickerDropzone?.value === 'yes';
  pickerDemo.directory = pickerDirectory?.value === 'yes';
  pickerDemo.capture = (pickerCapture?.value ?? '') as LmFilePicker['capture'];
  pickerDemo.required = state === 'required';
  pickerDemo.disabled = state === 'disabled';
  pickerDemo.invalid = state === 'invalid';
  if (pickerStatus) {
    pickerStatus.textContent = `${pickerDemo.accept || 'any file'} · ${
      pickerDemo.multiple ? 'multiple' : 'single'
    } · max ${pickerDemo.maxFiles ?? '∞'} files · ${pickerDemo.maxSize ?? '∞'} bytes each · min ${
      pickerDemo.minSize ?? '0'
    } bytes · ${pickerDemo.helpText ? 'help' : 'no help'} · ${
      pickerDemo.errorMessage || 'no custom error'
    } · ${pickerDemo.dropzone ? 'dropzone' : 'button only'} · ${
      pickerDemo.directory ? 'directory' : 'files'
    } · ${pickerDemo.capture || 'no capture'} · ${state} · ${pickerDemo.files.length} selected`;
  }
}

for (const select of [
  pickerAccept,
  pickerMultiple,
  pickerMaxFiles,
  pickerMaxSize,
  pickerMaxTotal,
  pickerMinSize,
  pickerHelp,
  pickerError,
  pickerDropzone,
  pickerDirectory,
  pickerCapture,
  pickerState,
]) {
  select?.addEventListener('lm-change', updatePickerDemo);
}
updatePickerDemo();

pickerDemo?.addEventListener('lm-change', () => {
  if (pickerStatus)
    pickerStatus.textContent = `selection changed · ${pickerDemo.files.length} file(s)`;
});
pickerDemo?.addEventListener('lm-reject', (event) => {
  const detail = (event as CustomEvent<{ rejected: unknown[] }>).detail;
  if (pickerStatus) pickerStatus.textContent = `rejected ${detail.rejected.length} file(s)`;
});

const fileIconDemo = document.querySelector<LmFileIcon>('#file-icon-demo');
const fileIconFormat = document.querySelector<LmSelect>('#file-icon-format');
const fileIconKind = document.querySelector<LmSelect>('#file-icon-kind');
const fileIconSize = document.querySelector<LmSelect>('#file-icon-size');
const fileIconColor = document.querySelector<LmSelect>('#file-icon-color');
const fileIconExtensionColor = document.querySelector<LmSelect>('#file-icon-extension-color');
const fileIconExtension = document.querySelector<LmSelect>('#file-icon-extension');
const fileIconLabel = document.querySelector<LmSelect>('#file-icon-label');
const fileIconSource = document.querySelector<LmSelect>('#file-icon-source');
const fileIconStatus = document.querySelector<HTMLElement>('#file-icon-status');

function updateFileIconDemo(): void {
  if (!fileIconDemo || !fileIconFormat) return;
  const [mimeType = '', filename = 'file'] = fileIconFormat.value.split('|');
  const kind = (fileIconKind?.value ?? 'file') as LmFileIcon['kind'];
  fileIconDemo.kind = kind;
  fileIconDemo.mimeType = kind === 'file' ? mimeType : '';
  fileIconDemo.name = kind === 'directory' ? 'src' : kind === 'link' ? 'latest' : filename;
  if (fileIconSize) fileIconDemo.size = fileIconSize.value as LmFileIcon['size'];
  fileIconDemo.color = fileIconColor?.value ?? '';
  fileIconDemo.extensionColor = fileIconExtensionColor?.value ?? '';
  fileIconDemo.extension = fileIconExtension?.value ?? '';
  fileIconDemo.label = fileIconLabel?.value === 'none' ? '' : fileIconLabel?.value || '';
  fileIconDemo.file =
    fileIconSource?.value === 'file' && kind === 'file'
      ? new File([], fileIconDemo.name, { type: fileIconDemo.mimeType })
      : undefined;
  if (fileIconStatus) {
    fileIconStatus.textContent = `${fileIconDemo.category} · ${fileIconDemo.name} · ${
      fileIconDemo.extension || 'auto extension'
    } · ${fileIconSource?.value === 'file' ? 'File object' : 'name + MIME'} · ${
      fileIconDemo.label ? `label: ${fileIconDemo.label}` : 'decorative'
    }`;
  }
}

for (const select of [
  fileIconFormat,
  fileIconKind,
  fileIconSize,
  fileIconColor,
  fileIconExtensionColor,
  fileIconExtension,
  fileIconLabel,
  fileIconSource,
]) {
  select?.addEventListener('lm-change', updateFileIconDemo);
}
updateFileIconDemo();

const codeDemo = document.querySelector<LmCode>('#code-demo');
const codeSample = document.querySelector<LmSelect>('#code-sample');
const codeLayout = document.querySelector<LmSelect>('#code-layout');
const codeStatus = document.querySelector<HTMLElement>('#code-status');

function updateCodeDemo(): void {
  if (!codeDemo || !codeSample || !codeLayout) return;
  const sample = CODE_SAMPLES[codeSample.value as keyof typeof CODE_SAMPLES];
  if (!sample) return;

  codeDemo.language = '';
  codeDemo.name = sample.name;
  codeDemo.mimeType = '';
  codeDemo.code = sample.code;
  codeDemo.lineNumbers = codeLayout.value === 'full';
  codeDemo.copy = codeLayout.value !== 'plain';
  codeDemo.wrap = codeLayout.value === 'wrap';

  if (codeStatus) {
    codeStatus.textContent = `${codeDemo.resolvedLanguage} · ${
      codeLayout.value === 'wrap' ? 'wrapped' : codeLayout.value === 'full' ? 'gutter' : 'plain'
    } · ${codeDemo.lineNumbers ? 'line numbers' : 'no line numbers'}`;
  }
}

for (const select of [codeSample, codeLayout]) {
  select?.addEventListener('lm-change', updateCodeDemo);
}
updateCodeDemo();

const editorDemo = document.querySelector<LmCodeEditor>('#editor-demo');
const editorSample = document.querySelector<LmSelect>('#editor-sample');
const editorMode = document.querySelector<LmSelect>('#editor-mode');
const editorLayout = document.querySelector<LmSelect>('#editor-layout');
const editorStatus = document.querySelector<HTMLElement>('#editor-status');
const editorHost = document.querySelector<LmEditor>('#editor-host');
const editorHostSave = document.querySelector<LmButton>('#editor-host-save');

const EDITOR_COMPLETIONS: Record<string, CodeCompletionItem[]> = {
  typescript: [
    { label: 'const', kind: 'keyword', detail: 'keyword' },
    { label: 'function', kind: 'keyword', detail: 'keyword' },
    { label: 'return', kind: 'keyword', detail: 'keyword' },
    { label: 'interface', kind: 'type', detail: 'type' },
    { label: 'console', kind: 'variable', detail: 'global' },
    { label: 'document', kind: 'variable', detail: 'global' },
    { label: 'querySelector', kind: 'function', detail: 'Element' },
    { label: 'addEventListener', kind: 'function', detail: 'EventTarget' },
  ],
  javascript: [
    { label: 'const', kind: 'keyword', detail: 'keyword' },
    { label: 'function', kind: 'keyword', detail: 'keyword' },
    { label: 'return', kind: 'keyword', detail: 'keyword' },
    { label: 'console', kind: 'variable', detail: 'global' },
    { label: 'document', kind: 'variable', detail: 'global' },
    { label: 'addEventListener', kind: 'function', detail: 'EventTarget' },
  ],
  json: [
    { label: 'true', kind: 'constant', detail: 'boolean' },
    { label: 'false', kind: 'constant', detail: 'boolean' },
    { label: 'null', kind: 'constant', detail: 'null' },
  ],
  css: [
    { label: 'display', kind: 'property', detail: 'property' },
    { label: 'grid', kind: 'constant', detail: 'value' },
    { label: 'flex', kind: 'constant', detail: 'value' },
    { label: 'color', kind: 'property', detail: 'property' },
    { label: 'padding', kind: 'property', detail: 'property' },
  ],
};

editorDemo?.addEventListener('lm-completion-insert', (event) => {
  const detail = (event as CustomEvent<{ item: { label: string } }>).detail;
  if (editorStatus) editorStatus.textContent = `Inserted ${detail.item.label}.`;
});

if (editorDemo) {
  editorDemo.completions = withDocumentSymbols(
    ({ language }) => EDITOR_COMPLETIONS[language]?.map((item) => ({ ...item })) ?? [],
  );
  editorDemo.diagnostics = createSyntaxDiagnostics();
}

function updateEditorDemo(): void {
  if (!editorDemo || !editorSample || !editorMode || !editorLayout) return;
  const sample = CODE_SAMPLES[editorSample.value as keyof typeof CODE_SAMPLES];
  if (!sample) return;

  editorDemo.language = '';
  editorDemo.name = sample.name;
  editorDemo.value = sample.code;
  editorDemo.readonly = editorMode.value === 'readonly';
  editorDemo.loading = editorMode.value === 'loading';
  editorDemo.lineNumbers = editorLayout.value !== 'wrap';
  editorDemo.wrap = editorLayout.value === 'wrap';
  if (editorStatus) {
    editorStatus.textContent = `${editorDemo.resolvedLanguage} · ${editorMode.value} · ${
      editorLayout.value
    }`;
  }
}

for (const select of [editorSample, editorMode, editorLayout]) {
  select?.addEventListener('lm-change', updateEditorDemo);
}

editorDemo?.addEventListener('lm-input', () => {
  if (editorStatus)
    editorStatus.textContent = `edited · ${editorDemo.value.length} characters · ${
      editorDemo.dirty ? 'dirty' : 'clean'
    }`;
});
editorDemo?.addEventListener('lm-selection-change', (event) => {
  const detail = (event as CustomEvent<{ line: number; column: number }>).detail;
  if (editorStatus) editorStatus.textContent = `Ln ${detail.line}, Col ${detail.column}`;
});
editorDemo?.addEventListener('lm-save', () => {
  if (editorDemo) editorDemo.dirty = false;
  if (editorStatus) editorStatus.textContent = 'Saved locally (demo only).';
});
updateEditorDemo();

const editorHostSurface = editorHost?.querySelector<HTMLElement>('[slot="surface"]');

editorHost?.addEventListener('lm-save', () => {
  editorHost.dirty = false;
  if (editorStatus) editorStatus.textContent = 'Custom host saved.';
});
editorHostSurface?.addEventListener('input', () => {
  if (editorHost) editorHost.dirty = true;
});
editorHostSave?.addEventListener('click', () => {
  editorHostSurface?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true,
      bubbles: true,
      composed: true,
    }),
  );
});

const markdownDemo = document.querySelector<LmMarkdown>('#markdown-demo');
const markdownSample = document.querySelector<LmSelect>('#markdown-sample');

function updateMarkdownDemo(): void {
  if (!markdownDemo || !markdownSample) return;
  const sample = MARKDOWN_SAMPLES[markdownSample.value as keyof typeof MARKDOWN_SAMPLES];
  if (sample) markdownDemo.markdown = sample;
}

markdownSample?.addEventListener('lm-change', updateMarkdownDemo);
updateMarkdownDemo();

const consoleDemo = document.querySelector<LmConsole>('#console-demo');
const consoleWrite = document.querySelector<LmButton>('#console-write');
const consoleClear = document.querySelector<LmButton>('#console-clear');

if (consoleDemo) {
  consoleDemo.lines = [
    { text: '$ bun run test', level: 'info' },
    { text: '1141 passed, 0 failed', level: 'success' },
    { text: '1 snapshot outdated', level: 'warning' },
    { text: 'Build failed: missing export', level: 'error' },
  ];
}

consoleWrite?.addEventListener('click', () => {
  consoleDemo?.write('Sample line', 'info');
});
consoleClear?.addEventListener('click', () => consoleDemo?.clear());

const promptDemo = document.querySelector<LmPrompt>('#prompt-demo');
const promptStatus = document.querySelector<HTMLElement>('#prompt-status');

if (promptDemo) {
  promptDemo.addEventListener('lm-submit', (event) => {
    if (promptStatus) {
      const detail = (event as CustomEvent<{ value: string }>).detail;
      promptStatus.textContent = `Submitted ${detail.value.length} characters`;
    }
  });
}

const promptSql = document.querySelector<LmPrompt>('#prompt-sql');
const promptSqlStatus = document.querySelector<HTMLElement>('#prompt-sql-status');

if (promptSql) {
  promptSql.diagnostics = ({ value }) => {
    const diagnostics: CodeDiagnostic[] = [];
    const quote = value.lastIndexOf("'");
    if (quote >= 0 && value.slice(0, quote).split("'").length % 2 === 1) {
      diagnostics.push({
        message: 'Unclosed string literal',
        start: quote,
        end: value.length,
      });
    }

    const trailing = value.match(/,\s*$/);
    if (trailing) {
      const start = value.length - trailing[0].length;
      diagnostics.push({
        message: 'Dangling comma',
        severity: 'warning',
        start,
        end: start + 1,
      });
    }

    return diagnostics;
  };

  promptSql.addEventListener('lm-diagnostic', (event) => {
    if (!promptSqlStatus) return;
    const detail = (event as CustomEvent<{ diagnostics: readonly unknown[] }>).detail;
    promptSqlStatus.textContent =
      detail.diagnostics.length === 0
        ? 'No diagnostics'
        : `${detail.diagnostics.length} diagnostic${detail.diagnostics.length === 1 ? '' : 's'}`;
  });
}

const keyboardDemo = document.querySelector<LmKeyboard>('#keyboard-demo');
const keyboardStatus = document.querySelector<HTMLElement>('#keyboard-status');

keyboardDemo?.addEventListener('lm-key-input', (event) => {
  if (keyboardStatus) {
    const detail = (event as CustomEvent<{ value: string }>).detail;
    keyboardStatus.textContent = `Key: ${detail.value.length} characters`;
  }
});

const terminalDemo = document.querySelector<LmTerminal>('#terminal-demo');
const terminalStatus = document.querySelector<HTMLElement>('#terminal-status');
const terminalPlain = document.querySelector<LmSwitch>('#terminal-plain');
const terminalHelp = document.querySelector<LmButton>('#terminal-help');
const terminalClear = document.querySelector<LmButton>('#terminal-clear');
const terminalReconnect = document.querySelector<LmButton>('#terminal-reconnect');

const terminalBanner = ['Simulated PTY ready. Type help.'];
let terminalSimulator = createTerminalSimulator({ banner: terminalBanner });

function connectTerminal(): void {
  if (!terminalDemo) return;
  const plain = terminalPlain?.checked ?? false;
  terminalSimulator.dispose();
  terminalSimulator = createTerminalSimulator({ ansi: !plain, banner: terminalBanner });
  terminalDemo.clear();
  terminalDemo.transport = terminalSimulator;
  terminalDemo.adapter = plain ? undefined : xtermAdapter();
  if (terminalStatus) terminalStatus.textContent = plain ? 'Plain text view' : 'Connecting xterm…';
}

function reportTerminal(): void {
  if (terminalStatus) {
    terminalStatus.textContent = `${terminalSimulator.commands.length} command(s) sent`;
  }
}

if (terminalDemo) {
  connectTerminal();
  terminalDemo.addEventListener('lm-terminal-ready', (event) => {
    const detail = (event as CustomEvent<{ adapter?: string }>).detail;
    if (terminalStatus) {
      const text = (detail.adapter ?? 'text') === 'text' ? ' (output only)' : '';
      terminalStatus.textContent = `Adapter ready: ${detail.adapter ?? 'text'}${text}`;
    }
  });
  terminalDemo.addEventListener('lm-terminal-error', (event) => {
    if (terminalStatus) {
      const detail = (event as CustomEvent<{ message: string }>).detail;
      terminalStatus.textContent = `Error: ${detail.message}`;
    }
  });

  terminalHelp?.addEventListener('click', () => {
    terminalDemo.write('help\r');
    reportTerminal();
  });

  terminalClear?.addEventListener('click', () => {
    terminalDemo.clear();
    if (terminalStatus) terminalStatus.textContent = 'View cleared';
  });

  terminalReconnect?.addEventListener('click', () => {
    connectTerminal();
  });

  terminalPlain?.addEventListener('lm-change', () => {
    connectTerminal();
  });
}

const SVG_SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
  <rect width="320" height="200" rx="16" fill="#1d2433" />
  <circle cx="160" cy="86" r="42" fill="#4f7cff" />
  <path d="M160 60v52M134 86h52" stroke="#fff" stroke-width="10" stroke-linecap="round" />
  <text x="160" y="160" fill="#e8ebf2" font-family="sans-serif" font-size="18" text-anchor="middle">diagram.svg</text>
</svg>`;

const NOTES_SAMPLE = `Lumbre UI file preview
======================

This text is read in bounded chunks so a large file never blocks the
interface. The preview keeps the content selectable and scrollable, and the
host revokes any object URL when the file changes.

- One renderer at a time
- Explicit renderer wins
- Instance renderers win over the global registry
- Errors fall back to the file icon`;

const previewSamples: Record<string, File> = {
  diagram: new File([SVG_SAMPLE], 'diagram.svg', { type: 'image/svg+xml' }),
  notes: new File([NOTES_SAMPLE], 'notes.txt', { type: 'text/plain' }),
  package: new File(
    [
      JSON.stringify(
        { name: 'lumbre-ui', private: true, workspaces: ['packages/*', 'apps/*'] },
        null,
        2,
      ),
    ],
    'package.json',
    { type: 'application/json' },
  ),
  archive: new File([new Uint8Array([80, 75, 3, 4])], 'bundle.zip', {
    type: 'application/zip',
  }),
};

const customTextRenderer: FilePreviewRenderer = {
  id: 'custom-text',
  test: () => true,
  render: (context) => `Custom preview: ${context.name}`,
};

const filePreviewDemo = document.querySelector<LmFilePreview>('#file-preview-demo');
const filePreviewSample = document.querySelector<LmSelect>('#file-preview-sample');
const filePreviewRenderer = document.querySelector<LmSelect>('#file-preview-renderer');
const filePreviewLength = document.querySelector<LmSelect>('#file-preview-length');
const filePreviewName = document.querySelector<LmSelect>('#file-preview-name');
const filePreviewAlt = document.querySelector<LmSelect>('#file-preview-alt');
const filePreviewPicker = document.querySelector<HTMLElement>('#file-preview-picker');
const filePreviewStatus = document.querySelector<HTMLElement>('#file-preview-status');
let previewFile: File | null = previewSamples.diagram ?? null;

function updateFilePreviewDemo(): void {
  if (!filePreviewDemo) return;
  filePreviewDemo.file = previewFile;
  filePreviewDemo.renderers =
    filePreviewRenderer?.value === 'custom-text' ? [customTextRenderer] : [];
  filePreviewDemo.renderer =
    filePreviewRenderer?.value === 'custom-text'
      ? 'custom-text'
      : (filePreviewRenderer?.value ?? '');
  filePreviewDemo.maxTextLength = Number(filePreviewLength?.value || 20000);
  filePreviewDemo.name = filePreviewName?.value ?? '';
  filePreviewDemo.alt = filePreviewAlt?.value ?? '';
  void filePreviewDemo.updateComplete.then(() => {
    if (filePreviewStatus) {
      filePreviewStatus.textContent = previewFile
        ? `${filePreviewDemo.name || previewFile.name} · ${filePreviewDemo.selectedRenderer.id} · ${
            filePreviewDemo.alt || 'no alt'
          }`
        : 'No file selected';
    }
  });
}

filePreviewSample?.addEventListener('lm-change', () => {
  previewFile = filePreviewSample ? (previewSamples[filePreviewSample.value] ?? null) : null;
  updateFilePreviewDemo();
});

filePreviewRenderer?.addEventListener('lm-change', updateFilePreviewDemo);
filePreviewLength?.addEventListener('lm-change', updateFilePreviewDemo);
filePreviewName?.addEventListener('lm-change', updateFilePreviewDemo);
filePreviewAlt?.addEventListener('lm-change', updateFilePreviewDemo);

filePreviewPicker?.addEventListener('lm-change', (event) => {
  const detail = (event as CustomEvent<{ files: File[] }>).detail;
  previewFile = detail.files[0] ?? previewSamples.diagram ?? null;
  updateFilePreviewDemo();
});

updateFilePreviewDemo();

const badgeDemo = document.querySelector<LmBadge>('#badge-demo');
const badgeTone = document.querySelector<LmSelect>('#badge-tone');
const badgeVariant = document.querySelector<LmSelect>('#badge-variant');
const badgeSize = document.querySelector<LmSelect>('#badge-size');
const badgePill = document.querySelector<LmSelect>('#badge-pill');
const badgeContent = document.querySelector<LmSelect>('#badge-content');
const badgeStatus = document.querySelector<HTMLElement>('#badge-status');

function updateBadgeDemo(): void {
  if (!badgeDemo) return;
  badgeDemo.tone = (badgeTone?.value ?? 'neutral') as LmBadge['tone'];
  badgeDemo.variant = (badgeVariant?.value ?? 'soft') as LmBadge['variant'];
  badgeDemo.size = (badgeSize?.value ?? 'md') as LmBadge['size'];
  badgeDemo.pill = badgePill?.value === 'yes';
  badgeDemo.textContent = badgeContent?.value || 'New';
  if (badgeStatus) {
    badgeStatus.textContent = `${badgeDemo.tone} · ${badgeDemo.variant} · ${badgeDemo.size} · ${
      badgeDemo.pill ? 'pill' : 'rect'
    }`;
  }
}

for (const select of [badgeTone, badgeVariant, badgeSize, badgePill, badgeContent]) {
  select?.addEventListener('lm-change', updateBadgeDemo);
}
updateBadgeDemo();

const dividerDemo = document.querySelector<LmDivider>('#divider-demo');
const dividerStage = document.querySelector<HTMLElement>('#divider-stage');
const dividerOrientation = document.querySelector<LmSelect>('#divider-orientation');
const dividerDecorative = document.querySelector<LmSelect>('#divider-decorative');
const dividerThickness = document.querySelector<LmSelect>('#divider-thickness');
const dividerStatus = document.querySelector<HTMLElement>('#divider-status');

function updateDividerDemo(): void {
  if (!dividerDemo) return;
  const orientation = dividerOrientation?.value === 'vertical' ? 'vertical' : 'horizontal';
  const decorative = dividerDecorative?.value === 'yes';
  const thickness = dividerThickness?.value || '1px';
  dividerDemo.vertical = orientation === 'vertical';
  dividerDemo.decorative = decorative;
  dividerDemo.style.setProperty('--lm-divider-thickness', thickness);
  if (dividerStage) dividerStage.dataset.orientation = orientation;
  if (dividerStatus) {
    dividerStatus.textContent = `${orientation} · ${
      decorative ? 'presentation (decorative)' : 'separator'
    } · ${thickness}`;
  }
}

for (const select of [dividerOrientation, dividerDecorative, dividerThickness]) {
  select?.addEventListener('lm-change', updateDividerDemo);
}
updateDividerDemo();

const iconDemo = document.querySelector<LmIcon>('#icon-demo');
const iconName = document.querySelector<LmSelect>('#icon-name');
const iconSize = document.querySelector<LmSelect>('#icon-size');
const iconFlip = document.querySelector<LmSelect>('#icon-flip');
const iconLabel = document.querySelector<LmSelect>('#icon-label');
const iconStatus = document.querySelector<HTMLElement>('#icon-status');

function updateIconDemo(): void {
  if (!iconDemo) return;
  const name = iconName?.value || 'search';
  const labelMode = iconLabel?.value ?? 'auto';
  iconDemo.name = name;
  iconDemo.size = (iconSize?.value ?? 'md') as LmIcon['size'];
  iconDemo.flip = iconFlip?.value === 'yes';
  iconDemo.label = labelMode === 'none' ? '' : labelMode === 'custom' ? 'Search' : name;
  if (iconStatus) {
    iconStatus.textContent = `${name} · ${iconDemo.size} · ${
      iconDemo.flip ? 'flipped' : 'normal'
    } · ${iconDemo.label ? `label: ${iconDemo.label}` : 'decorative'}`;
  }
}

for (const select of [iconName, iconSize, iconFlip, iconLabel]) {
  select?.addEventListener('lm-change', updateIconDemo);
}
updateIconDemo();

const scrollDemo = document.querySelector<LmScrollbar>('#scrollbar-demo');
const scrollLabel = document.querySelector<LmSelect>('#scrollbar-label');
const scrollFocusable = document.querySelector<LmSelect>('#scrollbar-focusable');
const scrollWidth = document.querySelector<LmSelect>('#scrollbar-width');
const scrollGutter = document.querySelector<LmSelect>('#scrollbar-gutter');
const scrollSize = document.querySelector<LmSelect>('#scrollbar-size');
const scrollOverscroll = document.querySelector<LmSelect>('#scrollbar-overscroll');
const scrollStatus = document.querySelector<HTMLElement>('#scrollbar-status');

function updateScrollbarDemo(): void {
  if (!scrollDemo) return;
  const label = scrollLabel?.value && scrollLabel.value !== 'none' ? scrollLabel.value : '';
  const focusable = scrollFocusable?.value !== 'no';
  const width = scrollWidth?.value || 'auto';
  const gutter = scrollGutter?.value || 'auto';
  const size = scrollSize?.value || '0.5rem';
  const overscroll = scrollOverscroll?.value || 'auto';
  scrollDemo.label = label;
  scrollDemo.focusable = focusable;
  scrollDemo.style.setProperty('--lm-scrollbar-width', width);
  scrollDemo.style.setProperty('--lm-scrollbar-gutter', gutter);
  scrollDemo.style.setProperty('--lm-scrollbar-size', size);
  scrollDemo.style.setProperty('--lm-scrollbar-overscroll', overscroll);
  if (scrollStatus) {
    scrollStatus.textContent = `${label || 'no label'} · ${
      focusable ? 'focusable' : 'not focusable'
    } · width ${width} · gutter ${gutter} · size ${size} · overscroll ${overscroll}`;
  }
}

for (const select of [
  scrollLabel,
  scrollFocusable,
  scrollWidth,
  scrollGutter,
  scrollSize,
  scrollOverscroll,
]) {
  select?.addEventListener('lm-change', updateScrollbarDemo);
}
updateScrollbarDemo();

const spinnerDemo = document.querySelector<LmSpinner>('#spinner-demo');
const spinnerSize = document.querySelector<LmSelect>('#spinner-size');
const spinnerLabel = document.querySelector<LmSelect>('#spinner-label');
const spinnerStatus = document.querySelector<HTMLElement>('#spinner-status');

function updateSpinnerDemo(): void {
  if (!spinnerDemo) return;
  const label = spinnerLabel?.value === 'default' ? '' : spinnerLabel?.value || '';
  spinnerDemo.size = (spinnerSize?.value ?? 'md') as LmSpinner['size'];
  spinnerDemo.label = label;
  if (spinnerStatus) {
    spinnerStatus.textContent = `${spinnerDemo.size} · ${label || 'default Loading message'}`;
  }
}

for (const select of [spinnerSize, spinnerLabel]) {
  select?.addEventListener('lm-change', updateSpinnerDemo);
}
updateSpinnerDemo();

const buttonDemo = document.querySelector<LmButton>('#button-demo');
const buttonForm = document.querySelector<HTMLFormElement>('#button-form');
const buttonVariant = document.querySelector<LmSelect>('#button-variant');
const buttonTone = document.querySelector<LmSelect>('#button-tone');
const buttonSize = document.querySelector<LmSelect>('#button-size');
const buttonState = document.querySelector<LmSelect>('#button-state');
const buttonType = document.querySelector<LmSelect>('#button-type');
const buttonIcon = document.querySelector<LmSelect>('#button-icon');
const buttonLabel = document.querySelector<LmSelect>('#button-label');
const buttonContent = document.querySelector<LmSelect>('#button-content');
const buttonStatus = document.querySelector<HTMLElement>('#button-status');

function updateButtonDemo(): void {
  if (!buttonDemo) return;
  const label = buttonLabel?.value || 'Save';
  const content = buttonContent?.value ?? 'text';
  const icon =
    content === 'icon-only' && buttonIcon?.value === 'none' ? 'start' : buttonIcon?.value;
  buttonDemo.variant = (buttonVariant?.value ?? 'solid') as LmButton['variant'];
  buttonDemo.tone = (buttonTone?.value ?? 'primary') as LmButton['tone'];
  buttonDemo.size = (buttonSize?.value ?? 'md') as LmButton['size'];
  buttonDemo.disabled = buttonState?.value === 'disabled';
  buttonDemo.loading = buttonState?.value === 'loading';
  buttonDemo.type = (buttonType?.value ?? 'button') as LmButton['type'];
  buttonDemo.value = label.toLowerCase();
  buttonDemo.ariaLabel = content === 'icon-only' ? label : '';
  buttonDemo.replaceChildren();
  const appendIcon = (slot: 'icon-start' | 'icon-end', name: string): void => {
    const element = document.createElement('lm-icon');
    element.slot = slot;
    element.name = name;
    buttonDemo?.append(element);
  };
  if (icon === 'start' || icon === 'both') appendIcon('icon-start', 'plus');
  if (content === 'text') buttonDemo.append(document.createTextNode(label));
  if (icon === 'end' || icon === 'both') appendIcon('icon-end', 'chevron-right');
  if (buttonStatus && buttonState?.value === 'normal') {
    buttonStatus.textContent = `${buttonDemo.variant} · ${buttonDemo.tone} · ${buttonDemo.size} · ${
      buttonDemo.type
    } · ${icon ?? 'no icon'} · ${content === 'icon-only' ? `aria-label: ${label}` : label}`;
  } else if (buttonStatus) {
    buttonStatus.textContent = `${buttonState?.value} · ${label}`;
  }
}

for (const select of [
  buttonVariant,
  buttonTone,
  buttonSize,
  buttonState,
  buttonType,
  buttonIcon,
  buttonLabel,
  buttonContent,
]) {
  select?.addEventListener('lm-change', updateButtonDemo);
}
updateButtonDemo();

buttonDemo?.addEventListener('click', () => {
  if (buttonDemo.type !== 'button' || !buttonStatus) return;
  buttonStatus.textContent = `click · intent=${buttonDemo.value}`;
});
buttonForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!buttonStatus) return;
  const submitter = (event as SubmitEvent).submitter as HTMLButtonElement | null;
  const data = new FormData(buttonForm, submitter ?? undefined);
  buttonStatus.textContent = `submit · intent=${data.get('intent')} · query=${data.get('query')}`;
});
buttonForm?.addEventListener('reset', () => {
  if (buttonStatus) buttonStatus.textContent = 'reset · form restored';
});

const menuDemo = document.querySelector<LmMenu>('#menu-demo');
const menuPresentation = document.querySelector<LmSelect>('#menu-presentation');
const menuPlacement = document.querySelector<LmSelect>('#menu-placement');
const menuDisabled = document.querySelector<LmSelect>('#menu-disabled');
const menuLabel = document.querySelector<LmSelect>('#menu-label');
const menuStatus = document.querySelector<HTMLElement>('#menu-status');

function updateMenuDemo(): void {
  if (!menuDemo) return;
  menuDemo.presentation = (menuPresentation?.value ?? 'auto') as LmMenu['presentation'];
  menuDemo.placement = (menuPlacement?.value ?? 'bottom-start') as LmMenu['placement'];
  menuDemo.disabled = menuDisabled?.value === 'yes';
  menuDemo.ariaLabel = menuLabel?.value || 'Actions';
  if (menuStatus) {
    menuStatus.textContent = `${menuDemo.presentation} · ${menuDemo.placement} · ${
      menuDemo.disabled ? 'disabled' : 'enabled'
    } · ${menuDemo.ariaLabel}`;
  }
}

for (const select of [menuPresentation, menuPlacement, menuDisabled, menuLabel]) {
  select?.addEventListener('lm-change', updateMenuDemo);
}
updateMenuDemo();

menuDemo?.addEventListener('lm-open', (event) => {
  if (menuStatus) menuStatus.textContent = `open · ${(event as CustomEvent).detail.presentation}`;
});
menuDemo?.addEventListener('lm-close', (event) => {
  if (menuStatus) menuStatus.textContent = `close · ${(event as CustomEvent).detail.presentation}`;
});

const contextMenu = document.querySelector<LmMenu>('#context-menu');
const contextPresentation = document.querySelector<LmSelect>('#context-presentation');
const contextPlacement = document.querySelector<LmSelect>('#context-placement');
const contextSubmenu = document.querySelector<LmSelect>('#context-submenu');
const contextDisabled = document.querySelector<LmSelect>('#context-disabled');
const contextStatus = document.querySelector<HTMLElement>('#context-status');

function createMenuItem(
  label: string,
  options: { disabled?: boolean; submenu?: LmMenu } = {},
): LmMenuItem {
  const item = document.createElement('lm-menu-item') as LmMenuItem;
  item.textContent = label;
  item.disabled = options.disabled ?? false;
  if (options.submenu) {
    options.submenu.slot = 'submenu';
    item.append(options.submenu);
  }
  return item;
}

function createSubmenu(label: string, items: HTMLElement[]): LmMenu {
  const menu = document.createElement('lm-menu') as LmMenu;
  menu.placement = 'right-start';
  menu.ariaLabel = label;
  menu.append(...items);
  return menu;
}

function contextMenuItems(): HTMLElement[] {
  const alignItems = ['Align left', 'Align center', 'Align right', 'Distribute evenly'].map(
    (label) => createMenuItem(label),
  );
  const arrangeItems = ['Bring to front', 'Bring forward', 'Send backward', 'Send to back'].map(
    (label) => createMenuItem(label),
  );
  if ((contextSubmenu?.value ?? 'one') === 'two') {
    arrangeItems.push(
      createMenuItem('More', { submenu: createSubmenu('More actions', alignItems) }),
    );
  }
  const items: HTMLElement[] = [createMenuItem('Duplicate')];
  if ((contextSubmenu?.value ?? 'one') !== 'none') {
    items.push(
      createMenuItem('Arrange', { submenu: createSubmenu('Arrange actions', arrangeItems) }),
    );
  }
  items.push(createMenuItem('Rename'));
  items.push(createMenuItem('Archive', { disabled: contextDisabled?.value === 'one' }));
  return items;
}

function updateContextMenuDemo(): void {
  if (!contextMenu) return;
  contextMenu.presentation = (contextPresentation?.value ?? 'auto') as LmMenu['presentation'];
  contextMenu.placement = (contextPlacement?.value ?? 'bottom-start') as LmMenu['placement'];
  contextMenu.replaceChildren(...contextMenuItems());
  if (contextStatus) {
    contextStatus.textContent = `${contextMenu.presentation} · ${contextMenu.placement} · ${
      contextSubmenu?.value ?? 'one'
    } submenu · ${contextDisabled?.value === 'one' ? 'one disabled item' : 'no disabled items'}`;
  }
}

for (const select of [contextPresentation, contextPlacement, contextSubmenu, contextDisabled]) {
  select?.addEventListener('lm-change', updateContextMenuDemo);
}
updateContextMenuDemo();

contextMenu?.addEventListener('lm-open', (event) => {
  if (contextStatus)
    contextStatus.textContent = `open · ${(event as CustomEvent).detail.presentation}`;
});
contextMenu?.addEventListener('lm-close', (event) => {
  if (contextStatus)
    contextStatus.textContent = `close · ${(event as CustomEvent).detail.presentation}`;
});

const FLAG_NAMES: Record<string, string> = {
  es: 'Spain',
  fr: 'France',
  de: 'Germany',
  it: 'Italy',
  pt: 'Portugal',
  gb: 'United Kingdom',
  us: 'United States',
  mx: 'Mexico',
  ar: 'Argentina',
  br: 'Brazil',
  jp: 'Japan',
  cn: 'China',
  in: 'India',
  au: 'Australia',
  ca: 'Canada',
  eu: 'European Union',
  zz: 'Unknown country',
};

const flagDemo = document.querySelector<LmFlag>('#flag-demo');
const flagCountry = document.querySelector<LmSelect>('#flag-country');
const flagLabel = document.querySelector<LmSelect>('#flag-label');
const flagShape = document.querySelector<LmSelect>('#flag-shape');
const flagSize = document.querySelector<LmSelect>('#flag-size');
const flagStatus = document.querySelector<HTMLElement>('#flag-status');

function updateFlagDemo(): void {
  if (!flagDemo) return;
  const country = flagCountry?.value || 'es';
  const labelMode = flagLabel?.value ?? 'auto';
  flagDemo.country = country;
  flagDemo.label =
    labelMode === 'none'
      ? ''
      : labelMode === 'custom'
        ? 'Country flag'
        : (FLAG_NAMES[country] ?? country);
  flagDemo.shape = (flagShape?.value ?? 'rect') as LmFlag['shape'];
  flagDemo.size = (flagSize?.value ?? 'md') as LmFlag['size'];
  if (flagStatus) {
    flagStatus.textContent = `${country} · ${flagDemo.shape} · ${flagDemo.size} · ${
      flagDemo.label ? `label: ${flagDemo.label}` : 'decorative'
    }`;
  }
}

for (const select of [flagCountry, flagLabel, flagShape, flagSize]) {
  select?.addEventListener('lm-change', updateFlagDemo);
}
updateFlagDemo();

const fieldDemo = document.querySelector<LmField>('#field-demo');
const fieldLabel = document.querySelector<LmSelect>('#field-label');
const fieldHelp = document.querySelector<LmSelect>('#field-help');
const fieldError = document.querySelector<LmSelect>('#field-error');
const fieldRequired = document.querySelector<LmSelect>('#field-required');
const fieldInvalid = document.querySelector<LmSelect>('#field-invalid');
const fieldInline = document.querySelector<LmSelect>('#field-inline');
const fieldStatus = document.querySelector<HTMLElement>('#field-status');

function updateFieldDemo(): void {
  if (!fieldDemo) return;
  fieldDemo.label = fieldLabel?.value || 'Email';
  fieldDemo.helpText = fieldHelp?.value === 'none' ? '' : fieldHelp?.value || '';
  fieldDemo.errorMessage = fieldError?.value === 'none' ? '' : fieldError?.value || '';
  fieldDemo.required = fieldRequired?.value === 'yes';
  fieldDemo.invalid = fieldInvalid?.value === 'yes';
  fieldDemo.inline = fieldInline?.value === 'yes';
  if (fieldStatus) {
    fieldStatus.textContent = `${fieldDemo.label} · ${fieldDemo.inline ? 'inline' : 'stacked'} · ${
      fieldDemo.required ? 'required' : 'optional'
    } · ${fieldDemo.invalid ? 'invalid' : 'valid'} · ${
      fieldDemo.helpText ? 'help' : 'no help'
    } · ${fieldDemo.errorMessage ? 'error message' : 'no error message'}`;
  }
}

for (const select of [
  fieldLabel,
  fieldHelp,
  fieldError,
  fieldRequired,
  fieldInvalid,
  fieldInline,
]) {
  select?.addEventListener('lm-change', updateFieldDemo);
}
updateFieldDemo();

const formDemo = document.querySelector<LmForm>('#form-demo');
const formNovalidate = document.querySelector<LmSelect>('#form-novalidate');
const formMethod = document.querySelector<LmSelect>('#form-method');
const formAction = document.querySelector<LmSelect>('#form-action');
const formStatus = document.querySelector<HTMLElement>('#form-status');

function updateFormDemo(): void {
  if (!formDemo) return;
  formDemo.noValidate = formNovalidate?.value === 'yes';
  if (formMethod?.value) formDemo.setAttribute('method', formMethod.value);
  else formDemo.removeAttribute('method');
  if (formAction?.value === '/save') formDemo.setAttribute('action', '/save');
  else formDemo.removeAttribute('action');
  if (formStatus) {
    formStatus.textContent = `${formDemo.noValidate ? 'novalidate' : 'validated'} · ${
      formDemo.getAttribute('method') ?? 'GET'
    } · action ${formDemo.getAttribute('action') ?? 'none'} · submit is prevented so the page stays in place.`;
  }
}

for (const select of [formNovalidate, formMethod, formAction]) {
  select?.addEventListener('lm-change', updateFormDemo);
}
updateFormDemo();

formDemo?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!formStatus) return;
  const data = new FormData(formDemo.form ?? undefined);
  formStatus.textContent = `submit · nickname=${data.get('nickname')}`;
});
formDemo?.addEventListener('reset', () => {
  if (formStatus) formStatus.textContent = 'reset · nickname restored';
});
document.querySelector('#form-validity')?.addEventListener('click', () => {
  if (!formDemo || !formStatus) return;
  formStatus.textContent = `reportValidity · ${formDemo.reportValidity() ? 'valid' : 'invalid'}`;
});

const inputDemo = document.querySelector<LmInput>('#input-demo');
const inputType = document.querySelector<LmSelect>('#input-type');
const inputSize = document.querySelector<LmSelect>('#input-size');
const inputState = document.querySelector<LmSelect>('#input-state');
const inputRequired = document.querySelector<LmSelect>('#input-required');
const inputHelp = document.querySelector<LmSelect>('#input-help');
const inputPlaceholder = document.querySelector<LmSelect>('#input-placeholder');
const inputValue = document.querySelector<LmSelect>('#input-value');
const inputAutocomplete = document.querySelector<LmSelect>('#input-autocomplete');
const inputInputmode = document.querySelector<LmSelect>('#input-inputmode');
const inputPattern = document.querySelector<LmSelect>('#input-pattern');
const inputNumeric = document.querySelector<LmSelect>('#input-numeric');
const inputLength = document.querySelector<LmSelect>('#input-length');
const inputStatus = document.querySelector<HTMLElement>('#input-status');

function updateInputDemo(): void {
  if (!inputDemo) return;
  const state = inputState?.value ?? 'normal';
  inputDemo.type = (inputType?.value ?? 'text') as LmInput['type'];
  inputDemo.size = (inputSize?.value ?? 'md') as LmInput['size'];
  inputDemo.disabled = state === 'disabled';
  inputDemo.readonly = state === 'readonly';
  inputDemo.invalid = state === 'invalid';
  inputDemo.required = inputRequired?.value === 'yes';
  inputDemo.helpText = inputHelp?.value === 'none' ? '' : inputHelp?.value || '';
  inputDemo.placeholder = inputPlaceholder?.value || '';
  inputDemo.autocomplete = inputAutocomplete?.value || '';
  inputDemo.inputmode = inputInputmode?.value || '';
  inputDemo.pattern = inputPattern?.value || '';
  const numeric = (inputNumeric?.value ?? 'none').split('-');
  inputDemo.min = numeric.length === 3 ? numeric[0]! : '';
  inputDemo.max = numeric.length === 3 ? numeric[1]! : '';
  inputDemo.step = numeric.length === 3 ? numeric[2]! : '';
  const length = (inputLength?.value ?? 'none').split('-');
  inputDemo.minlength = length.length === 2 ? Number(length[0]) : undefined;
  inputDemo.maxlength = length.length === 2 ? Number(length[1]) : undefined;
  if (inputStatus) {
    inputStatus.textContent = `${inputDemo.type} · ${inputDemo.size} · ${state} · ${
      inputDemo.required ? 'required' : 'optional'
    } · autocomplete ${inputDemo.autocomplete || 'none'} · inputmode ${
      inputDemo.inputmode || 'none'
    } · pattern ${inputDemo.pattern || 'none'} · min/max/step ${
      inputDemo.min || inputDemo.max || inputDemo.step
        ? `${inputDemo.min || '—'}/${inputDemo.max || '—'}/${inputDemo.step || '—'}`
        : 'none'
    } · length ${
      inputDemo.minlength !== undefined || inputDemo.maxlength !== undefined
        ? `${inputDemo.minlength ?? '—'}–${inputDemo.maxlength ?? '—'}`
        : 'none'
    }`;
  }
}

for (const select of [
  inputType,
  inputSize,
  inputState,
  inputRequired,
  inputHelp,
  inputPlaceholder,
  inputAutocomplete,
  inputInputmode,
  inputPattern,
  inputNumeric,
  inputLength,
]) {
  select?.addEventListener('lm-change', updateInputDemo);
}
updateInputDemo();

inputValue?.addEventListener('lm-change', () => {
  if (inputDemo) inputDemo.value = inputValue.value;
});
if (inputDemo) inputDemo.value = inputValue?.value ?? '';

inputDemo?.addEventListener('lm-change', (event) => {
  if (inputStatus) {
    inputStatus.textContent = `committed value: ${(event as CustomEvent<{ value: string }>).detail.value}`;
  }
});

const phoneDemo = document.querySelector<LmPhoneInput>('#phone-demo');
const phoneCountry = document.querySelector<LmSelect>('#phone-country');
const phoneFormat = document.querySelector<LmSelect>('#phone-format');
const phoneSize = document.querySelector<LmSelect>('#phone-size');
const phoneState = document.querySelector<LmSelect>('#phone-state');
const phoneRequired = document.querySelector<LmSelect>('#phone-required');
const phoneValue = document.querySelector<LmSelect>('#phone-value');
const phoneHelp = document.querySelector<LmSelect>('#phone-help');
const phonePlaceholder = document.querySelector<LmSelect>('#phone-placeholder');
const phoneAutocomplete = document.querySelector<LmSelect>('#phone-autocomplete');
const phoneError = document.querySelector<LmSelect>('#phone-error');
const phoneStatus = document.querySelector<HTMLElement>('#phone-status');

function updatePhoneDemo(): void {
  if (!phoneDemo) return;
  const state = phoneState?.value ?? 'normal';
  phoneDemo.country = phoneCountry?.value || 'ES';
  phoneDemo.format = (phoneFormat?.value ?? 'national') as LmPhoneInput['format'];
  phoneDemo.size = (phoneSize?.value ?? 'md') as LmPhoneInput['size'];
  phoneDemo.disabled = state === 'disabled';
  phoneDemo.readonly = state === 'readonly';
  phoneDemo.invalid = state === 'invalid';
  phoneDemo.required = phoneRequired?.value === 'yes';
  phoneDemo.helpText = phoneHelp?.value === 'none' ? '' : phoneHelp?.value || '';
  phoneDemo.placeholder = phonePlaceholder?.value || '';
  phoneDemo.autocomplete = phoneAutocomplete?.value || 'tel';
  phoneDemo.errorMessage = phoneError?.value === 'none' ? '' : phoneError?.value || '';
  if (phoneStatus) {
    phoneStatus.textContent = `${phoneDemo.country} · ${phoneDemo.format} · ${phoneDemo.size} · ${state} · ${
      phoneDemo.required ? 'required' : 'optional'
    } · ${phoneDemo.helpText ? 'help' : 'no help'} · autocomplete ${
      phoneDemo.autocomplete || 'none'
    } · ${phoneDemo.value || 'no value'}`;
  }
}

for (const select of [
  phoneCountry,
  phoneFormat,
  phoneSize,
  phoneState,
  phoneRequired,
  phoneHelp,
  phonePlaceholder,
  phoneAutocomplete,
  phoneError,
]) {
  select?.addEventListener('lm-change', updatePhoneDemo);
}
updatePhoneDemo();

phoneValue?.addEventListener('lm-change', () => {
  if (phoneDemo) phoneDemo.value = phoneValue.value;
});
if (phoneDemo) phoneDemo.value = phoneValue?.value ?? '';

phoneDemo?.addEventListener('lm-change', (event) => {
  if (phoneStatus) {
    const detail = (event as CustomEvent<{ value: string; valid: boolean }>).detail;
    phoneStatus.textContent = `E.164: ${detail.value || '—'} · ${detail.valid ? 'valid' : 'invalid'}`;
  }
});

const textareaDemo = document.querySelector<LmTextarea>('#textarea-demo');
const textareaSize = document.querySelector<LmSelect>('#textarea-size');
const textareaResize = document.querySelector<LmSelect>('#textarea-resize');
const textareaRows = document.querySelector<LmSelect>('#textarea-rows');
const textareaState = document.querySelector<LmSelect>('#textarea-state');
const textareaRequired = document.querySelector<LmSelect>('#textarea-required');
const textareaHelp = document.querySelector<LmSelect>('#textarea-help');
const textareaPlaceholder = document.querySelector<LmSelect>('#textarea-placeholder');
const textareaAutocomplete = document.querySelector<LmSelect>('#textarea-autocomplete');
const textareaLength = document.querySelector<LmSelect>('#textarea-length');
const textareaStatus = document.querySelector<HTMLElement>('#textarea-status');

function updateTextareaDemo(): void {
  if (!textareaDemo) return;
  const state = textareaState?.value ?? 'normal';
  textareaDemo.size = (textareaSize?.value ?? 'md') as LmTextarea['size'];
  textareaDemo.resize = (textareaResize?.value ?? 'vertical') as LmTextarea['resize'];
  textareaDemo.rows = Number(textareaRows?.value || 3);
  textareaDemo.disabled = state === 'disabled';
  textareaDemo.readonly = state === 'readonly';
  textareaDemo.invalid = state === 'invalid';
  textareaDemo.required = textareaRequired?.value === 'yes';
  textareaDemo.helpText = textareaHelp?.value === 'none' ? '' : textareaHelp?.value || '';
  textareaDemo.placeholder = textareaPlaceholder?.value || '';
  textareaDemo.autocomplete = textareaAutocomplete?.value || '';
  const length = (textareaLength?.value ?? 'none').split('-');
  textareaDemo.minlength = length.length === 2 ? Number(length[0]) : undefined;
  textareaDemo.maxlength = length.length === 2 ? Number(length[1]) : undefined;
  if (textareaStatus) {
    textareaStatus.textContent = `${textareaDemo.size} · resize ${textareaDemo.resize} · ${
      textareaDemo.rows
    } rows · ${state} · ${textareaDemo.required ? 'required' : 'optional'} · autocomplete ${
      textareaDemo.autocomplete || 'none'
    } · length ${
      textareaDemo.minlength !== undefined || textareaDemo.maxlength !== undefined
        ? `${textareaDemo.minlength ?? '—'}–${textareaDemo.maxlength ?? '—'}`
        : 'none'
    }`;
  }
}

for (const select of [
  textareaSize,
  textareaResize,
  textareaRows,
  textareaState,
  textareaRequired,
  textareaHelp,
  textareaPlaceholder,
  textareaAutocomplete,
  textareaLength,
]) {
  select?.addEventListener('lm-change', updateTextareaDemo);
}
updateTextareaDemo();

textareaDemo?.addEventListener('lm-change', (event) => {
  if (textareaStatus) {
    textareaStatus.textContent = `committed ${(event as CustomEvent<{ value: string }>).detail.value.length} characters`;
  }
});

const checkboxDemo = document.querySelector<LmCheckbox>('#checkbox-demo');
const checkboxSize = document.querySelector<LmSelect>('#checkbox-size');
const checkboxState = document.querySelector<LmSelect>('#checkbox-state');
const checkboxChecked = document.querySelector<LmSelect>('#checkbox-checked');
const checkboxRequired = document.querySelector<LmSelect>('#checkbox-required');
const checkboxHelp = document.querySelector<LmSelect>('#checkbox-help');
const checkboxValue = document.querySelector<LmSelect>('#checkbox-value');
const checkboxStatus = document.querySelector<HTMLElement>('#checkbox-status');

function updateCheckboxDemo(): void {
  if (!checkboxDemo) return;
  const state = checkboxState?.value ?? 'normal';
  checkboxDemo.size = (checkboxSize?.value ?? 'md') as LmCheckbox['size'];
  checkboxDemo.disabled = state === 'disabled';
  checkboxDemo.indeterminate = state === 'indeterminate';
  checkboxDemo.invalid = state === 'invalid';
  checkboxDemo.checked = checkboxChecked?.value === 'yes';
  checkboxDemo.required = checkboxRequired?.value === 'yes';
  checkboxDemo.helpText = checkboxHelp?.value === 'none' ? '' : checkboxHelp?.value || '';
  checkboxDemo.value = checkboxValue?.value || 'on';
  if (checkboxStatus) {
    checkboxStatus.textContent = `${checkboxDemo.size} · ${state} · ${
      checkboxDemo.checked ? 'checked' : 'unchecked'
    } · ${checkboxDemo.required ? 'required' : 'optional'} · value ${checkboxDemo.value} · ${
      checkboxDemo.helpText ? 'help' : 'no help'
    }`;
  }
}

for (const select of [
  checkboxSize,
  checkboxState,
  checkboxChecked,
  checkboxRequired,
  checkboxHelp,
  checkboxValue,
]) {
  select?.addEventListener('lm-change', updateCheckboxDemo);
}
updateCheckboxDemo();

checkboxDemo?.addEventListener('lm-change', (event) => {
  if (checkboxStatus) {
    checkboxStatus.textContent = `checked: ${(event as CustomEvent<{ checked: boolean }>).detail.checked}`;
  }
});

const switchDemo = document.querySelector<LmSwitch>('#switch-demo');
const switchSize = document.querySelector<LmSelect>('#switch-size');
const switchState = document.querySelector<LmSelect>('#switch-state');
const switchChecked = document.querySelector<LmSelect>('#switch-checked');
const switchRequired = document.querySelector<LmSelect>('#switch-required');
const switchHelp = document.querySelector<LmSelect>('#switch-help');
const switchValue = document.querySelector<LmSelect>('#switch-value');
const switchStatus = document.querySelector<HTMLElement>('#switch-status');

function updateSwitchDemo(): void {
  if (!switchDemo) return;
  const state = switchState?.value ?? 'normal';
  switchDemo.size = (switchSize?.value ?? 'md') as LmSwitch['size'];
  switchDemo.disabled = state === 'disabled';
  switchDemo.invalid = state === 'invalid';
  switchDemo.checked = switchChecked?.value === 'yes';
  switchDemo.required = switchRequired?.value === 'yes';
  switchDemo.helpText = switchHelp?.value === 'none' ? '' : switchHelp?.value || '';
  switchDemo.value = switchValue?.value || 'on';
  if (switchStatus) {
    switchStatus.textContent = `${switchDemo.size} · ${state} · ${
      switchDemo.checked ? 'on' : 'off'
    } · ${switchDemo.required ? 'required' : 'optional'} · value ${switchDemo.value} · ${
      switchDemo.helpText ? 'help' : 'no help'
    }`;
  }
}

for (const select of [
  switchSize,
  switchState,
  switchChecked,
  switchRequired,
  switchHelp,
  switchValue,
]) {
  select?.addEventListener('lm-change', updateSwitchDemo);
}
updateSwitchDemo();

switchDemo?.addEventListener('lm-change', (event) => {
  if (switchStatus) {
    switchStatus.textContent = `on: ${(event as CustomEvent<{ checked: boolean }>).detail.checked}`;
  }
});

const radioDemo = document.querySelector<LmRadioGroup>('#radio-demo');
const radioOrientation = document.querySelector<LmSelect>('#radio-orientation');
const radioSize = document.querySelector<LmSelect>('#radio-size');
const radioState = document.querySelector<LmSelect>('#radio-state');
const radioRequired = document.querySelector<LmSelect>('#radio-required');
const radioValue = document.querySelector<LmSelect>('#radio-value');
const radioHelp = document.querySelector<LmSelect>('#radio-help');
const radioDisabledOption = document.querySelector<LmSelect>('#radio-disabled-option');
const radioError = document.querySelector<LmSelect>('#radio-error');
const radioStatus = document.querySelector<HTMLElement>('#radio-status');

function updateRadioDemo(): void {
  if (!radioDemo) return;
  const state = radioState?.value ?? 'normal';
  radioDemo.orientation = (radioOrientation?.value ?? 'vertical') as LmRadioGroup['orientation'];
  radioDemo.size = (radioSize?.value ?? 'md') as LmRadioGroup['size'];
  radioDemo.disabled = state === 'disabled';
  radioDemo.invalid = state === 'invalid';
  radioDemo.required = radioRequired?.value === 'yes';
  radioDemo.value = radioValue?.value || '';
  radioDemo.helpText = radioHelp?.value === 'none' ? '' : radioHelp?.value || '';
  radioDemo.errorMessage = radioError?.value === 'none' ? '' : radioError?.value || '';
  for (const radio of radioDemo.querySelectorAll<
    HTMLElement & { value: string; disabled: boolean }
  >(':scope > lm-radio')) {
    radio.disabled = radio.value === radioDisabledOption?.value;
  }
  if (radioStatus) {
    radioStatus.textContent = `${radioDemo.orientation} · ${radioDemo.size} · ${state} · value ${
      radioDemo.value || 'none'
    } · ${radioDemo.required ? 'required' : 'optional'} · ${
      radioDisabledOption?.value ? `${radioDisabledOption.value} disabled` : 'no disabled option'
    } · ${radioDemo.errorMessage || 'no custom error'}`;
  }
}

for (const select of [
  radioOrientation,
  radioSize,
  radioState,
  radioRequired,
  radioValue,
  radioHelp,
  radioDisabledOption,
  radioError,
]) {
  select?.addEventListener('lm-change', updateRadioDemo);
}
updateRadioDemo();

radioDemo?.addEventListener('lm-change', (event) => {
  if (radioStatus) {
    radioStatus.textContent = `selected: ${(event as CustomEvent<{ value: string }>).detail.value || 'none'}`;
  }
});

const selectDemo = document.querySelector<LmSelect>('#select-demo');
const selectSize = document.querySelector<LmSelect>('#select-size');
const selectPresentation = document.querySelector<LmSelect>('#select-presentation');
const selectState = document.querySelector<LmSelect>('#select-state');
const selectRequired = document.querySelector<LmSelect>('#select-required');
const selectValue = document.querySelector<LmSelect>('#select-value');
const selectPlaceholder = document.querySelector<LmSelect>('#select-placeholder');
const selectHelp = document.querySelector<LmSelect>('#select-help');
const selectError = document.querySelector<LmSelect>('#select-error');
const selectOpen = document.querySelector<LmSelect>('#select-open');
const selectStatus = document.querySelector<HTMLElement>('#select-status');

function updateSelectDemo(): void {
  if (!selectDemo) return;
  const state = selectState?.value ?? 'normal';
  selectDemo.size = (selectSize?.value ?? 'md') as LmSelect['size'];
  selectDemo.presentation = (selectPresentation?.value ?? 'auto') as LmSelect['presentation'];
  selectDemo.disabled = state === 'disabled';
  selectDemo.invalid = state === 'invalid';
  selectDemo.required = selectRequired?.value === 'yes';
  selectDemo.value = selectValue?.value || '';
  selectDemo.placeholder = selectPlaceholder?.value || '';
  selectDemo.helpText = selectHelp?.value === 'none' ? '' : selectHelp?.value || '';
  selectDemo.errorMessage = selectError?.value === 'none' ? '' : selectError?.value || '';
  const shouldOpen = selectOpen?.value === 'yes';
  if (shouldOpen && !selectDemo.open) selectDemo.open = true;
  else if (!shouldOpen && selectDemo.open) selectDemo.open = false;
  if (selectStatus) {
    selectStatus.textContent = `${selectDemo.size} · ${selectDemo.presentation} · ${state} · value ${
      selectDemo.value || 'none'
    } · ${selectDemo.required ? 'required' : 'optional'} · ${
      selectDemo.helpText ? 'help' : 'no help'
    } · ${selectDemo.errorMessage || 'no custom error'} · ${selectDemo.open ? 'open' : 'closed'}`;
  }
}

for (const select of [
  selectSize,
  selectPresentation,
  selectState,
  selectRequired,
  selectValue,
  selectPlaceholder,
  selectHelp,
  selectError,
  selectOpen,
]) {
  select?.addEventListener('lm-change', updateSelectDemo);
}
updateSelectDemo();

selectDemo?.addEventListener('lm-change', (event) => {
  if (selectStatus) {
    selectStatus.textContent = `selected: ${(event as CustomEvent<{ value: string }>).detail.value}`;
  }
});
selectDemo?.addEventListener('lm-open', (event) => {
  if (selectOpen) selectOpen.value = 'yes';
  if (selectStatus) {
    selectStatus.textContent = `open · ${(event as CustomEvent<{ presentation: string }>).detail.presentation}`;
  }
});
selectDemo?.addEventListener('lm-close', () => {
  if (selectOpen) selectOpen.value = 'no';
});

const sliderDemo = document.querySelector<LmSlider>('#slider-demo');
const sliderMin = document.querySelector<LmSelect>('#slider-min');
const sliderMax = document.querySelector<LmSelect>('#slider-max');
const sliderStep = document.querySelector<LmSelect>('#slider-step');
const sliderLevels = document.querySelector<LmSelect>('#slider-levels');
const sliderSticky = document.querySelector<LmSelect>('#slider-sticky');
const sliderShowValue = document.querySelector<LmSelect>('#slider-show-value');
const sliderState = document.querySelector<LmSelect>('#slider-state');
const sliderSize = document.querySelector<LmSelect>('#slider-size');
const sliderValue = document.querySelector<LmSelect>('#slider-value');
const sliderHelp = document.querySelector<LmSelect>('#slider-help');
const sliderError = document.querySelector<LmSelect>('#slider-error');
const sliderStatus = document.querySelector<HTMLElement>('#slider-status');

function updateSliderDemo(): void {
  if (!sliderDemo) return;
  const state = sliderState?.value ?? 'normal';
  const min = Number(sliderMin?.value || 0);
  const max = Number(sliderMax?.value || 100);
  sliderDemo.min = String(min);
  sliderDemo.max = String(max);
  sliderDemo.step = sliderStep?.value || '1';
  sliderDemo.levels = Number(sliderLevels?.value || 0);
  if (sliderSticky?.value && sliderSticky.value !== 'none') {
    sliderDemo.setAttribute('sticky-points', sliderSticky.value);
  } else {
    sliderDemo.removeAttribute('sticky-points');
  }
  sliderDemo.showValue = sliderShowValue?.value === 'yes';
  sliderDemo.disabled = state === 'disabled';
  sliderDemo.invalid = state === 'invalid';
  sliderDemo.size = (sliderSize?.value ?? 'md') as LmSlider['size'];
  sliderDemo.helpText = sliderHelp?.value === 'none' ? '' : sliderHelp?.value || '';
  sliderDemo.errorMessage = sliderError?.value === 'none' ? '' : sliderError?.value || '';
  if (sliderStatus) {
    sliderStatus.textContent = `${min}–${max} · step ${sliderDemo.step} · ${
      sliderDemo.levels ? `${sliderDemo.levels} levels` : 'no levels'
    } · ${sliderSticky?.value === 'none' ? 'no sticky points' : 'sticky points'} · ${
      sliderDemo.showValue ? 'value shown' : 'value hidden'
    } · ${state} · ${sliderDemo.size} · ${sliderDemo.helpText ? 'help' : 'no help'} · ${
      sliderDemo.errorMessage || 'no custom error'
    } · value ${sliderDemo.value}`;
  }
}

for (const select of [
  sliderMin,
  sliderMax,
  sliderStep,
  sliderLevels,
  sliderSticky,
  sliderShowValue,
  sliderState,
  sliderSize,
  sliderHelp,
  sliderError,
]) {
  select?.addEventListener('lm-change', updateSliderDemo);
}
updateSliderDemo();

sliderValue?.addEventListener('lm-change', () => {
  if (sliderDemo) sliderDemo.value = sliderValue.value;
});
if (sliderDemo) sliderDemo.value = sliderValue?.value ?? '50';

sliderDemo?.addEventListener('lm-change', (event) => {
  if (sliderStatus) {
    sliderStatus.textContent = `committed value: ${(event as CustomEvent<{ value: string }>).detail.value}`;
  }
});

const listDemo = document.querySelector<LmList>('#list-demo');
const listMode = document.querySelector<LmSelect>('#list-mode');
const listValue = document.querySelector<LmSelect>('#list-value');
const listLabel = document.querySelector<LmSelect>('#list-label');
const listDisabled = document.querySelector<LmSelect>('#list-disabled');
const listContent = document.querySelector<LmSelect>('#list-content');
const listStatus = document.querySelector<HTMLElement>('#list-status');

function renderListOptions(): void {
  if (!listDemo) return;
  const rich = listContent?.value === 'rich';
  const options = [
    { value: 'inbox', label: 'Inbox', description: 'Unread messages', icon: 'file-text' },
    { value: 'sent', label: 'Sent', description: 'Outgoing messages', icon: 'check' },
    { value: 'archive', label: 'Archive', description: 'Stored items', icon: 'archive' },
  ];
  listDemo.replaceChildren();
  for (const item of options) {
    const option = document.createElement('lm-option') as LmOption;
    option.value = item.value;
    option.label = item.label;
    if (rich) {
      const icon = document.createElement('lm-icon') as LmIcon;
      icon.slot = 'media';
      icon.name = item.icon;
      const label = document.createElement('span');
      label.slot = 'label';
      label.textContent = item.label;
      const description = document.createElement('span');
      description.slot = 'description';
      description.textContent = item.description;
      option.append(icon, label, description);
    } else {
      option.textContent = item.label;
    }
    option.disabled = option.value === listDisabled?.value;
    listDemo.append(option);
  }
}

function updateListDemo(): void {
  if (!listDemo) return;
  listDemo.selectionMode = (listMode?.value ?? 'none') as LmList['selectionMode'];
  renderListOptions();
  listDemo.value = listValue?.value || '';
  listDemo.label = listLabel?.value || 'Folders';
  if (listStatus) {
    listStatus.textContent = `${listDemo.selectionMode} · value ${listDemo.value || 'none'} · ${
      listDemo.label
    } · ${listContent?.value === 'rich' ? 'rich options' : 'plain options'} · ${
      listDisabled?.value ? `${listDisabled.value} disabled` : 'no disabled item'
    }`;
  }
}

for (const select of [listMode, listValue, listLabel, listDisabled, listContent]) {
  select?.addEventListener('lm-change', updateListDemo);
}
updateListDemo();

listDemo?.addEventListener('lm-change', (event) => {
  if (listStatus) {
    const detail = (event as CustomEvent<{ values: string[] }>).detail;
    listStatus.textContent = `selected: ${detail.values.join(', ') || 'none'}`;
  }
});

const treeDemo = document.querySelector<LmTree>('#tree-demo');
const treeSrc = document.querySelector<LmTreeItem>('#tree-src');
const treeLazy = document.querySelector<LmTreeItem>('#tree-lazy');
const treeMode = document.querySelector<LmSelect>('#tree-mode');
const treeValue = document.querySelector<LmSelect>('#tree-value');
const treeLabel = document.querySelector<LmSelect>('#tree-label');
const treeExpanded = document.querySelector<LmSelect>('#tree-expanded');
const treeDisabled = document.querySelector<LmSelect>('#tree-disabled');
const treeStatus = document.querySelector<HTMLElement>('#tree-status');
let lazyTreeLoaded = false;

function updateTreeDemo(): void {
  if (!treeDemo) return;
  treeDemo.selectionMode = (treeMode?.value ?? 'none') as LmTree['selectionMode'];
  treeDemo.value = treeValue?.value || '';
  treeDemo.label = treeLabel?.value || 'Files';
  if (treeSrc) treeSrc.expanded = treeExpanded?.value === 'yes';
  for (const item of treeDemo.querySelectorAll<LmTreeItem>(':scope > lm-tree-item')) {
    item.disabled = item.value === treeDisabled?.value;
  }
  if (treeStatus) {
    treeStatus.textContent = `${treeDemo.selectionMode} · value ${treeDemo.value || 'none'} · ${
      treeDemo.label
    } · src ${treeSrc?.expanded ? 'expanded' : 'collapsed'} · ${
      treeDisabled?.value ? `${treeDisabled.value} disabled` : 'no disabled node'
    }${lazyTreeLoaded ? ' · lazy children loaded' : ' · expand Remote to load children'}`;
  }
}

for (const select of [treeMode, treeValue, treeLabel, treeExpanded, treeDisabled]) {
  select?.addEventListener('lm-change', updateTreeDemo);
}
updateTreeDemo();

treeDemo?.addEventListener('lm-change', (event) => {
  if (treeStatus) {
    const detail = (event as CustomEvent<{ values: string[] }>).detail;
    treeStatus.textContent = `selected: ${detail.values.join(', ') || 'none'}`;
  }
});

treeDemo?.addEventListener('lm-expand', (event) => {
  const item = (event as CustomEvent<{ item: LmTreeItem; value: string }>).detail.item;
  if (item !== treeLazy || lazyTreeLoaded) return;
  for (const label of ['report.pdf', 'notes.txt']) {
    const child = document.createElement('lm-tree-item') as LmTreeItem;
    child.value = label;
    child.label = label;
    item.append(child);
  }
  lazyTreeLoaded = true;
  updateTreeDemo();
});

const TABLE_PEOPLE: ReadonlyArray<{ name: string; role: string }> = [
  { name: 'Ada Lovelace', role: 'Engineer' },
  { name: 'Grace Hopper', role: 'Admiral' },
  { name: 'Alan Turing', role: 'Engineer' },
  { name: 'Katherine Johnson', role: 'Mathematician' },
  { name: 'Radia Perlman', role: 'Engineer' },
];

const tableDemo = document.querySelector<LmTable>('#table-demo');
const tableRows = document.querySelector<LmSelect>('#table-rows');
const tableSortable = document.querySelector<LmSelect>('#table-sortable');
const tableSort = document.querySelector<LmSelect>('#table-sort');
const tableStriped = document.querySelector<LmSelect>('#table-striped');
const tableDense = document.querySelector<LmSelect>('#table-dense');
const tableSticky = document.querySelector<LmSelect>('#table-sticky');
const tableState = document.querySelector<LmSelect>('#table-state');
const tableRender = document.querySelector<LmSelect>('#table-render');
const tableStatus = document.querySelector<HTMLElement>('#table-status');

function updateTableDemo(): void {
  if (!tableDemo) return;
  const sortable = tableSortable?.value === 'yes';
  const sort = (tableSort?.value || '').split(':');
  const key = sort[0] as 'name' | 'role' | undefined;
  const direction = (sort[1] ?? '') as 'asc' | 'desc' | '';
  const empty = tableState?.value === 'empty';
  const rows = empty
    ? []
    : TABLE_PEOPLE.slice(0, Number(tableRows?.value || 5)).map((person) => ({ ...person }));
  if (key && direction) {
    rows.sort((a, b) => a[key].localeCompare(b[key]) * (direction === 'desc' ? -1 : 1));
  }
  tableDemo.columns = [
    {
      key: 'name',
      label: 'Name',
      sortable,
      render:
        tableRender?.value === 'strong'
          ? (value: unknown) => {
              const strong = document.createElement('strong');
              strong.textContent = String(value ?? '');
              return strong;
            }
          : undefined,
    },
    { key: 'role', label: 'Role', sortable },
  ];
  tableDemo.rows = rows;
  tableDemo.emptyText = 'No members';
  tableDemo.sortKey = key ?? '';
  tableDemo.sortDirection = direction;
  tableDemo.striped = tableStriped?.value === 'yes';
  tableDemo.dense = tableDense?.value === 'yes';
  tableDemo.stickyHeader = tableSticky?.value === 'yes';
  if (tableStatus) {
    tableStatus.textContent = `${empty ? 'empty state' : `${rows.length} rows`} · ${
      sortable ? 'sortable headers' : 'static headers'
    } · ${key ? `${key} ${direction}` : 'unsorted'} · ${tableDemo.striped ? 'striped' : 'plain'} · ${
      tableDemo.dense ? 'dense' : 'comfortable'
    } · ${tableDemo.stickyHeader ? 'sticky header' : 'normal header'} · ${
      tableRender?.value === 'strong' ? 'bold name cells' : 'plain name cells'
    }`;
  }
}

for (const select of [
  tableRows,
  tableSortable,
  tableSort,
  tableStriped,
  tableDense,
  tableSticky,
  tableState,
  tableRender,
]) {
  select?.addEventListener('lm-change', updateTableDemo);
}
updateTableDemo();

tableDemo?.addEventListener('lm-sort', (event) => {
  const detail = (event as CustomEvent<{ key: string; direction: string }>).detail;
  if (tableSort) {
    tableSort.value = detail.direction ? `${detail.key}:${detail.direction}` : '';
  }
  updateTableDemo();
});

const chartDemo = document.querySelector<LmChart>('#chart-demo');
const chartType = document.querySelector<LmSelect>('#chart-type');
const chartPattern = document.querySelector<LmSelect>('#chart-pattern');
const chartLegend = document.querySelector<LmSelect>('#chart-legend');
const chartStatus = document.querySelector<HTMLElement>('#chart-status');

const CHART_CATEGORIES = ['Q1', 'Q2', 'Q3', 'Q4'];
const CHART_SERIES = [
  { id: 'alpha', label: 'Alpha', values: [12, 18, 9, 24] },
  { id: 'beta', label: 'Beta', values: [7, 14, 21, 11] },
];

function updateChartDemo(): void {
  if (!chartDemo) return;
  const type = chartType?.value || 'bar';
  const pattern = (chartPattern?.value || 'solid') as 'solid' | 'lines' | 'dots';
  chartDemo.type = type;
  chartDemo.categories = CHART_CATEGORIES;
  chartDemo.series = CHART_SERIES.map((series, index) => ({
    ...series,
    pattern: index === 0 ? 'solid' : pattern,
  }));
  chartDemo.legend = chartLegend?.value !== 'no';
  if (chartStatus) {
    chartStatus.textContent = `${type} · ${chartDemo.legend ? 'legend on' : 'legend off'} · ${
      pattern === 'solid' ? 'solid series' : `${pattern} second series`
    }`;
  }
}

for (const select of [chartType, chartPattern, chartLegend]) {
  select?.addEventListener('lm-change', updateChartDemo);
}
updateChartDemo();

const sparklineDemo = document.querySelector<LmSparkline>('#sparkline-demo');
const sparklineType = document.querySelector<LmSelect>('#sparkline-type');
const sparklineData = document.querySelector<LmSelect>('#sparkline-data');
const sparklineState = document.querySelector<LmSelect>('#sparkline-state');
const sparklineBounds = document.querySelector<LmSelect>('#sparkline-bounds');
const sparklineStatus = document.querySelector<HTMLElement>('#sparkline-status');

const SPARKLINE_DATASETS: Record<string, number[]> = {
  growth: [10, 14, 12, 19, 24],
  volatile: [18, 6, 22, 9, 25, 13],
  flat: [12, 12, 12, 12, 12],
  single: [18],
};

for (const [id, values, type] of [
  ['#sparkline-sample-line', [12, 18, 9, 24], 'line'],
  ['#sparkline-sample-area', [12, 16, 14, 18, 15, 20], 'area'],
  ['#sparkline-sample-bar', [4, 8, 6, 12, 9, 14], 'bar'],
] as const) {
  const sample = document.querySelector<LmSparkline>(id);
  if (!sample) continue;
  sample.type = type;
  sample.values = values;
}

function updateSparklineDemo(): void {
  if (!sparklineDemo) return;
  const type = (sparklineType?.value ?? 'line') as LmSparkline['type'];
  const data = sparklineData?.value || 'growth';
  const state = sparklineState?.value || 'data';
  sparklineDemo.type = type;
  sparklineDemo.error = state === 'error';
  sparklineDemo.values =
    state === 'empty' ? [] : [...(SPARKLINE_DATASETS[data] ?? SPARKLINE_DATASETS.growth!)];
  sparklineDemo.min = sparklineBounds?.value === 'zero' ? 0 : undefined;
  sparklineDemo.max = sparklineBounds?.value === 'zero' ? 40 : undefined;
  sparklineDemo.valueLabel =
    state === 'data' ? `Demo trend, ${data}, ${sparklineDemo.values.length} points` : 'Demo trend';
  if (sparklineStatus) {
    sparklineStatus.textContent = `${type} · ${data} · ${state} · ${
      sparklineBounds?.value === 'zero' ? 'bounded 0–40' : 'auto bounds'
    }`;
  }
}

for (const select of [sparklineType, sparklineData, sparklineState, sparklineBounds]) {
  select?.addEventListener('lm-change', updateSparklineDemo);
}
updateSparklineDemo();

const cardDemo = document.querySelector<LmCard>('#card-demo');
const cardVariant = document.querySelector<LmSelect>('#card-variant');
const cardMedia = document.querySelector<LmSelect>('#card-media');
const cardHeader = document.querySelector<LmSelect>('#card-header');
const cardFooter = document.querySelector<LmSelect>('#card-footer');
const cardStatus = document.querySelector<HTMLElement>('#card-status');

function updateCardDemo(): void {
  if (!cardDemo) return;
  cardDemo.variant = (cardVariant?.value ?? 'default') as LmCard['variant'];
  cardDemo.querySelectorAll(':scope > [slot]').forEach((node) => node.remove());
  if (cardMedia?.value === 'image') {
    const media = document.createElement('div');
    media.slot = 'media';
    media.className = 'card-media';
    cardDemo.append(media);
  }
  if (cardHeader?.value && cardHeader.value !== 'none') {
    const heading = document.createElement('h3');
    heading.slot = 'header';
    heading.textContent = cardHeader.value;
    cardDemo.append(heading);
  }
  if (cardFooter?.value && cardFooter.value !== 'none') {
    const badge = document.createElement('lm-badge');
    badge.slot = 'footer';
    badge.textContent = cardFooter.value;
    cardDemo.append(badge);
  }
  if (cardStatus) {
    cardStatus.textContent = `${cardDemo.variant} · ${cardMedia?.value === 'image' ? 'media' : 'no media'} · ${
      cardHeader?.value && cardHeader.value !== 'none' ? 'header' : 'no header'
    } · ${cardFooter?.value && cardFooter.value !== 'none' ? 'footer' : 'no footer'}`;
  }
}

for (const select of [cardVariant, cardMedia, cardHeader, cardFooter]) {
  select?.addEventListener('lm-change', updateCardDemo);
}
updateCardDemo();

const emptyDemo = document.querySelector<LmEmptyState>('#empty-demo');
const emptyHeading = document.querySelector<LmSelect>('#empty-heading');
const emptyDescription = document.querySelector<LmSelect>('#empty-description');
const emptyCompact = document.querySelector<LmSelect>('#empty-compact');
const emptyActions = document.querySelector<LmSelect>('#empty-actions');
const emptyIcon = document.querySelector<LmSelect>('#empty-icon');
const emptyStatus = document.querySelector<HTMLElement>('#empty-status');

function updateEmptyDemo(): void {
  if (!emptyDemo) return;
  emptyDemo.heading = emptyHeading?.value === 'none' ? '' : emptyHeading?.value || '';
  emptyDemo.description = emptyDescription?.value === 'none' ? '' : emptyDescription?.value || '';
  emptyDemo.compact = emptyCompact?.value === 'yes';
  emptyDemo.querySelector(':scope > [slot="actions"]')?.remove();
  emptyDemo.querySelector(':scope > [slot="icon"]')?.remove();
  if (emptyActions?.value === 'yes') {
    const button = document.createElement('lm-button');
    button.slot = 'actions';
    button.variant = 'outline';
    button.textContent = 'Clear filters';
    emptyDemo.append(button);
  }
  if (emptyIcon?.value && emptyIcon.value !== 'none') {
    const icon = document.createElement('lm-icon');
    icon.slot = 'icon';
    icon.name = emptyIcon.value;
    emptyDemo.append(icon);
  }
  if (emptyStatus) {
    emptyStatus.textContent = `${emptyDemo.heading || 'no heading'} · ${
      emptyDemo.description ? 'description' : 'no description'
    } · ${emptyDemo.compact ? 'compact' : 'comfortable'} · ${
      emptyActions?.value === 'yes' ? 'actions' : 'no actions'
    } · ${emptyIcon?.value && emptyIcon.value !== 'none' ? `${emptyIcon.value} icon` : 'no icon'}`;
  }
}

for (const select of [emptyHeading, emptyDescription, emptyCompact, emptyActions, emptyIcon]) {
  select?.addEventListener('lm-change', updateEmptyDemo);
}
updateEmptyDemo();

const skeletonDemo = document.querySelector<LmSkeleton>('#skeleton-demo');
const skeletonVariant = document.querySelector<LmSelect>('#skeleton-variant');
const skeletonAnimation = document.querySelector<LmSelect>('#skeleton-animation');
const skeletonDirection = document.querySelector<LmSelect>('#skeleton-direction');
const skeletonCount = document.querySelector<LmSelect>('#skeleton-count');
const skeletonSize = document.querySelector<LmSelect>('#skeleton-size');
const skeletonLabel = document.querySelector<LmSelect>('#skeleton-label');
const skeletonRadius = document.querySelector<LmSelect>('#skeleton-radius');
const skeletonAspect = document.querySelector<LmSelect>('#skeleton-aspect');
const skeletonStatus = document.querySelector<HTMLElement>('#skeleton-status');

function updateSkeletonDemo(): void {
  if (!skeletonDemo) return;
  const variant = (skeletonVariant?.value ?? 'text') as LmSkeleton['variant'];
  const animation = (skeletonAnimation?.value ?? 'none') as LmSkeleton['animation'];
  const count = Number(skeletonCount?.value || 1);
  skeletonDemo.variant = variant;
  skeletonDemo.animation = animation;
  skeletonDemo.animated = animation === 'shimmer';
  skeletonDemo.direction = (skeletonDirection?.value ?? 'column') as LmSkeleton['direction'];
  skeletonDemo.count = count;
  skeletonDemo.lines = 1;
  skeletonDemo.width = variant === 'text' ? '' : skeletonSize?.value || '';
  skeletonDemo.height = variant === 'circle' ? skeletonSize?.value || '' : '';
  skeletonDemo.radius = skeletonRadius?.value || '';
  skeletonDemo.aspectRatio = skeletonAspect?.value || '';
  skeletonDemo.label = skeletonLabel?.value === 'none' ? '' : skeletonLabel?.value || '';
  if (skeletonStatus) {
    skeletonStatus.textContent = `${variant} · ${animation} · ${skeletonDemo.direction} · ${
      count
    } shapes · radius ${skeletonDemo.radius || 'default'} · aspect ${
      skeletonDemo.aspectRatio || 'none'
    } · ${skeletonDemo.label ? `label: ${skeletonDemo.label}` : 'decorative'}`;
  }
}

for (const select of [
  skeletonVariant,
  skeletonAnimation,
  skeletonDirection,
  skeletonCount,
  skeletonSize,
  skeletonLabel,
  skeletonRadius,
  skeletonAspect,
]) {
  select?.addEventListener('lm-change', updateSkeletonDemo);
}
updateSkeletonDemo();

const alertDemo = document.querySelector<LmAlert>('#alert-demo');
const alertTone = document.querySelector<LmSelect>('#alert-tone');
const alertHeading = document.querySelector<LmSelect>('#alert-heading');
const alertDismissible = document.querySelector<LmSelect>('#alert-dismissible');
const alertOpen = document.querySelector<LmSelect>('#alert-open');
const alertActions = document.querySelector<LmSelect>('#alert-actions');
const alertIcon = document.querySelector<LmSelect>('#alert-icon');
const alertStatus = document.querySelector<HTMLElement>('#alert-status');

function updateAlertDemo(): void {
  if (!alertDemo) return;
  alertDemo.tone = (alertTone?.value ?? 'neutral') as LmAlert['tone'];
  alertDemo.heading = alertHeading?.value === 'none' ? '' : alertHeading?.value || '';
  alertDemo.dismissible = alertDismissible?.value === 'yes';
  alertDemo.open = alertOpen?.value === 'yes';
  alertDemo.querySelector(':scope > [slot="actions"]')?.remove();
  alertDemo.querySelector(':scope > [slot="icon"]')?.remove();
  if (alertActions?.value === 'button') {
    const button = document.createElement('lm-button');
    button.slot = 'actions';
    button.size = 'sm';
    button.variant = 'outline';
    button.textContent = 'Upgrade';
    alertDemo.append(button);
  }
  if (alertIcon?.value && alertIcon.value !== 'none') {
    const icon = document.createElement('lm-icon');
    icon.slot = 'icon';
    icon.name = alertIcon.value;
    alertDemo.append(icon);
  }
  if (alertStatus) {
    alertStatus.textContent = `${alertDemo.tone} · ${alertDemo.heading || 'no heading'} · ${
      alertDemo.dismissible ? 'dismissible' : 'fixed'
    } · ${alertDemo.open ? 'open' : 'closed'} · ${
      alertActions?.value === 'button' ? 'actions' : 'no actions'
    } · ${alertIcon?.value && alertIcon.value !== 'none' ? `${alertIcon.value} icon` : 'no icon'}`;
  }
}

for (const select of [
  alertTone,
  alertHeading,
  alertDismissible,
  alertOpen,
  alertActions,
  alertIcon,
]) {
  select?.addEventListener('lm-change', updateAlertDemo);
}
updateAlertDemo();

alertDemo?.addEventListener('lm-close', () => {
  if (alertOpen) alertOpen.value = 'no';
  updateAlertDemo();
});

const progressDemo = document.querySelector<LmProgress>('#progress-demo');
const progressType = document.querySelector<LmSelect>('#progress-type');
const progressTone = document.querySelector<LmSelect>('#progress-tone');
const progressValue = document.querySelector<LmSelect>('#progress-value');
const progressMax = document.querySelector<LmSelect>('#progress-max');
const progressIndeterminate = document.querySelector<LmSelect>('#progress-indeterminate');
const progressShowValue = document.querySelector<LmSelect>('#progress-show-value');
const progressLabel = document.querySelector<LmSelect>('#progress-label');
const progressStatus = document.querySelector<HTMLElement>('#progress-status');

function updateProgressDemo(): void {
  if (!progressDemo) return;
  progressDemo.type = (progressType?.value ?? 'linear') as LmProgress['type'];
  progressDemo.tone = (progressTone?.value ?? 'primary') as LmProgress['tone'];
  progressDemo.max = Number(progressMax?.value || 100);
  progressDemo.value = Number(progressValue?.value || 0);
  progressDemo.indeterminate = progressIndeterminate?.value === 'yes';
  progressDemo.showValue = progressShowValue?.value === 'yes';
  progressDemo.label = progressLabel?.value || 'Upload';
  if (progressStatus) {
    progressStatus.textContent = `${progressDemo.type} · ${progressDemo.tone} · ${
      progressDemo.indeterminate ? 'indeterminate' : `${progressDemo.value}/${progressDemo.max}`
    } · ${progressDemo.showValue ? 'value shown' : 'value hidden'} · ${progressDemo.label}`;
  }
}

for (const select of [
  progressType,
  progressTone,
  progressValue,
  progressMax,
  progressIndeterminate,
  progressShowValue,
  progressLabel,
]) {
  select?.addEventListener('lm-change', updateProgressDemo);
}
updateProgressDemo();

const numberDemo = document.querySelector<LmFormatNumber>('#number-demo');
const numberValue = document.querySelector<LmSelect>('#number-value');
const numberType = document.querySelector<LmSelect>('#number-type');
const numberCurrency = document.querySelector<LmSelect>('#number-currency');
const numberCurrencyDisplay = document.querySelector<LmSelect>('#number-currency-display');
const numberFraction = document.querySelector<LmSelect>('#number-fraction');
const numberGrouping = document.querySelector<LmSelect>('#number-grouping');
const numberLocale = document.querySelector<LmSelect>('#number-locale');
const numberMinInteger = document.querySelector<LmSelect>('#number-min-integer');
const numberStatus = document.querySelector<HTMLElement>('#number-status');

function updateNumberDemo(): void {
  if (!numberDemo) return;
  const type = (numberType?.value ?? 'decimal') as LmFormatNumber['type'];
  const fraction = numberFraction?.value ? Number(numberFraction.value) : Number.NaN;
  numberDemo.value = Number(numberValue?.value || 0);
  numberDemo.type = type;
  numberDemo.currency = type === 'currency' ? numberCurrency?.value || 'EUR' : '';
  numberDemo.currencyDisplay = (numberCurrencyDisplay?.value ??
    'symbol') as LmFormatNumber['currencyDisplay'];
  numberDemo.minimumFractionDigits = fraction;
  numberDemo.maximumFractionDigits = fraction;
  numberDemo.minimumIntegerDigits = numberMinInteger?.value
    ? Number(numberMinInteger.value)
    : Number.NaN;
  numberDemo.noGrouping = numberGrouping?.value === 'no';
  numberDemo.locale = numberLocale?.value || '';
  if (numberStatus) {
    numberStatus.textContent = `${numberDemo.type} · ${
      numberDemo.currency || 'no currency'
    } · ${numberDemo.currencyDisplay} · ${
      Number.isFinite(fraction) ? `${fraction} fraction digits` : 'locale fraction digits'
    } · min integer ${Number.isFinite(numberDemo.minimumIntegerDigits) ? numberDemo.minimumIntegerDigits : 'locale'} · ${
      numberDemo.noGrouping ? 'no grouping' : 'grouped'
    } · ${numberDemo.locale || 'active locale'}`;
  }
}

for (const select of [
  numberValue,
  numberType,
  numberCurrency,
  numberCurrencyDisplay,
  numberFraction,
  numberGrouping,
  numberLocale,
  numberMinInteger,
]) {
  select?.addEventListener('lm-change', updateNumberDemo);
}
updateNumberDemo();

const bytesDemo = document.querySelector<LmFormatBytes>('#bytes-demo');
const bytesValue = document.querySelector<LmSelect>('#bytes-value');
const bytesUnit = document.querySelector<LmSelect>('#bytes-unit');
const bytesDisplay = document.querySelector<LmSelect>('#bytes-display');
const bytesFraction = document.querySelector<LmSelect>('#bytes-fraction');
const bytesLocale = document.querySelector<LmSelect>('#bytes-locale');
const bytesStatus = document.querySelector<HTMLElement>('#bytes-status');

function updateBytesDemo(): void {
  if (!bytesDemo) return;
  bytesDemo.value = Number(bytesValue?.value || 0);
  bytesDemo.unit = (bytesUnit?.value ?? 'byte') as LmFormatBytes['unit'];
  bytesDemo.display = (bytesDisplay?.value ?? 'short') as LmFormatBytes['display'];
  bytesDemo.maximumFractionDigits = Number(bytesFraction?.value || 1);
  bytesDemo.locale = bytesLocale?.value || '';
  if (bytesStatus) {
    bytesStatus.textContent = `${bytesDemo.value} ${bytesDemo.unit} · ${bytesDemo.display} · ${
      bytesDemo.maximumFractionDigits
    } fraction digits · ${bytesDemo.locale || 'active locale'}`;
  }
}

for (const select of [bytesValue, bytesUnit, bytesDisplay, bytesFraction, bytesLocale]) {
  select?.addEventListener('lm-change', updateBytesDemo);
}
updateBytesDemo();

const dateDemo = document.querySelector<LmFormatDate>('#date-demo');
const dateValue = document.querySelector<LmSelect>('#date-value');
const dateLocale = document.querySelector<LmSelect>('#date-locale');
const dateTimezone = document.querySelector<LmSelect>('#date-timezone');
const dateWeekday = document.querySelector<LmSelect>('#date-weekday');
const dateMonth = document.querySelector<LmSelect>('#date-month');
const dateDay = document.querySelector<LmSelect>('#date-day');
const dateYear = document.querySelector<LmSelect>('#date-year');
const dateHour = document.querySelector<LmSelect>('#date-hour');
const dateMinute = document.querySelector<LmSelect>('#date-minute');
const dateSecond = document.querySelector<LmSelect>('#date-second');
const dateEra = document.querySelector<LmSelect>('#date-era');
const dateHourFormat = document.querySelector<LmSelect>('#date-hour-format');
const dateZoneName = document.querySelector<LmSelect>('#date-zone-name');
const dateStatus = document.querySelector<HTMLElement>('#date-status');

function updateDateDemo(): void {
  if (!dateDemo) return;
  dateDemo.date = dateValue?.value === 'invalid' ? 'not a date' : dateValue?.value || '';
  dateDemo.locale = dateLocale?.value || '';
  dateDemo.timeZone = dateTimezone?.value || '';
  dateDemo.weekday = (dateWeekday?.value ?? '') as LmFormatDate['weekday'];
  dateDemo.month = (dateMonth?.value ?? 'numeric') as LmFormatDate['month'];
  dateDemo.day = (dateDay?.value ?? 'numeric') as LmFormatDate['day'];
  dateDemo.year = (dateYear?.value ?? 'numeric') as LmFormatDate['year'];
  dateDemo.hour = (dateHour?.value ?? '') as LmFormatDate['hour'];
  dateDemo.minute = (dateMinute?.value ?? '') as LmFormatDate['minute'];
  dateDemo.second = (dateSecond?.value ?? '') as LmFormatDate['second'];
  dateDemo.era = (dateEra?.value ?? '') as LmFormatDate['era'];
  dateDemo.hourFormat = (dateHourFormat?.value ?? 'auto') as LmFormatDate['hourFormat'];
  dateDemo.timeZoneName = (dateZoneName?.value ?? '') as LmFormatDate['timeZoneName'];
  if (dateStatus) {
    dateStatus.textContent = `${dateDemo.date || 'no date'} · ${dateDemo.locale || 'active locale'} · ${
      dateDemo.timeZone || 'local zone'
    } · weekday ${dateDemo.weekday || 'none'} · era ${dateDemo.era || 'none'} · month ${
      dateDemo.month
    } · ${dateDemo.hour ? `hour ${dateDemo.hour}` : 'no hour'} · ${
      dateDemo.second ? `second ${dateDemo.second}` : 'no second'
    } · ${dateDemo.hourFormat} h · ${dateDemo.timeZoneName || 'no zone name'}`;
  }
}

for (const select of [
  dateValue,
  dateLocale,
  dateTimezone,
  dateWeekday,
  dateMonth,
  dateDay,
  dateYear,
  dateHour,
  dateMinute,
  dateSecond,
  dateEra,
  dateHourFormat,
  dateZoneName,
]) {
  select?.addEventListener('lm-change', updateDateDemo);
}
updateDateDemo();

const relativeDemo = document.querySelector<LmRelativeTime>('#relative-demo');
const relativeDate = document.querySelector<LmSelect>('#relative-date');
const relativeFormat = document.querySelector<LmSelect>('#relative-format');
const relativeNumeric = document.querySelector<LmSelect>('#relative-numeric');
const relativeSync = document.querySelector<LmSelect>('#relative-sync');
const relativeLocale = document.querySelector<LmSelect>('#relative-locale');
const relativeStatus = document.querySelector<HTMLElement>('#relative-status');

function relativeDateValue(key: string): string {
  const date = new Date();
  if (key === 'minutes') date.setMinutes(date.getMinutes() - 3);
  else if (key === 'days') date.setDate(date.getDate() - 3);
  else if (key === 'months') date.setMonth(date.getMonth() - 2);
  else if (key === 'years') date.setFullYear(date.getFullYear() - 1);
  else if (key === 'future') date.setDate(date.getDate() + 2);
  return key === 'invalid' ? 'not a date' : date.toISOString();
}

function updateRelativeDemo(): void {
  if (!relativeDemo) return;
  relativeDemo.date = relativeDateValue(relativeDate?.value ?? 'minutes');
  relativeDemo.format = (relativeFormat?.value ?? 'long') as LmRelativeTime['format'];
  relativeDemo.numeric = (relativeNumeric?.value ?? 'auto') as LmRelativeTime['numeric'];
  relativeDemo.sync = relativeSync?.value === 'yes';
  relativeDemo.locale = relativeLocale?.value || '';
  if (relativeStatus) {
    relativeStatus.textContent = `${relativeDemo.date} · ${relativeDemo.format} · ${
      relativeDemo.numeric
    } · ${relativeDemo.sync ? 'sync on' : 'sync off'} · ${relativeDemo.locale || 'active locale'}`;
  }
}

for (const select of [
  relativeDate,
  relativeFormat,
  relativeNumeric,
  relativeSync,
  relativeLocale,
]) {
  select?.addEventListener('lm-change', updateRelativeDemo);
}
updateRelativeDemo();

const phoneFormatDemo = document.querySelector<LmFormatPhone>('#phone-format-demo');
const phoneFormatValue = document.querySelector<LmSelect>('#phone-format-value');
const phoneFormatCountry = document.querySelector<LmSelect>('#phone-format-country');
const phoneFormatFormat = document.querySelector<LmSelect>('#phone-format-format');
const phoneFormatStatus = document.querySelector<HTMLElement>('#phone-format-status');

function updatePhoneFormatDemo(): void {
  if (!phoneFormatDemo) return;
  phoneFormatDemo.value = phoneFormatValue?.value || '';
  phoneFormatDemo.country = phoneFormatCountry?.value || '';
  phoneFormatDemo.format = (phoneFormatFormat?.value ?? 'national') as LmFormatPhone['format'];
  if (phoneFormatStatus) {
    phoneFormatStatus.textContent = `${phoneFormatDemo.value} · ${
      phoneFormatDemo.country || 'no default country'
    } · ${phoneFormatDemo.format}`;
  }
}

for (const select of [phoneFormatValue, phoneFormatCountry, phoneFormatFormat]) {
  select?.addEventListener('lm-change', updatePhoneFormatDemo);
}
updatePhoneFormatDemo();

const columnDemo = document.querySelector<LmColumn>('#column-demo');
const columnGap = document.querySelector<LmSelect>('#column-gap');
const columnAlign = document.querySelector<LmSelect>('#column-align');
const columnJustify = document.querySelector<LmSelect>('#column-justify');
const columnContainer = document.querySelector<LmSelect>('#column-container');
const columnStatus = document.querySelector<HTMLElement>('#column-status');

function updateColumnDemo(): void {
  if (!columnDemo) return;
  columnDemo.gap = (columnGap?.value ?? 'md') as LmColumn['gap'];
  columnDemo.align = (columnAlign?.value ?? 'stretch') as LmColumn['align'];
  columnDemo.justify = (columnJustify?.value ?? 'start') as LmColumn['justify'];
  columnDemo.container = (columnContainer?.value ?? 'inline-size') as LmColumn['container'];
  if (columnStatus) {
    columnStatus.textContent = `${columnDemo.gap} · ${columnDemo.align} · ${columnDemo.justify} · container ${columnDemo.container}`;
  }
}

for (const select of [columnGap, columnAlign, columnJustify, columnContainer]) {
  select?.addEventListener('lm-change', updateColumnDemo);
}
updateColumnDemo();

const rowDemo = document.querySelector<LmRow>('#row-demo');
const rowGap = document.querySelector<LmSelect>('#row-gap');
const rowAlign = document.querySelector<LmSelect>('#row-align');
const rowJustify = document.querySelector<LmSelect>('#row-justify');
const rowContainer = document.querySelector<LmSelect>('#row-container');
const rowStatus = document.querySelector<HTMLElement>('#row-status');

function updateRowDemo(): void {
  if (!rowDemo) return;
  rowDemo.gap = (rowGap?.value ?? 'md') as LmRow['gap'];
  rowDemo.align = (rowAlign?.value ?? 'center') as LmRow['align'];
  rowDemo.justify = (rowJustify?.value ?? 'start') as LmRow['justify'];
  rowDemo.container = (rowContainer?.value ?? 'inline-size') as LmRow['container'];
  if (rowStatus) {
    rowStatus.textContent = `${rowDemo.gap} · ${rowDemo.align} · ${rowDemo.justify} · container ${rowDemo.container}`;
  }
}

for (const select of [rowGap, rowAlign, rowJustify, rowContainer]) {
  select?.addEventListener('lm-change', updateRowDemo);
}
updateRowDemo();

const gridDemo = document.querySelector<LmGrid>('#grid-demo');
const gridGap = document.querySelector<LmSelect>('#grid-gap');
const gridColumns = document.querySelector<LmSelect>('#grid-columns');
const gridMin = document.querySelector<LmSelect>('#grid-min');
const gridContainer = document.querySelector<LmSelect>('#grid-container');
const gridStatus = document.querySelector<HTMLElement>('#grid-status');

function updateGridDemo(): void {
  if (!gridDemo) return;
  gridDemo.gap = (gridGap?.value ?? 'md') as LmGrid['gap'];
  gridDemo.columns = Number(gridColumns?.value || 0);
  gridDemo.min = gridMin?.value || '16rem';
  gridDemo.container = (gridContainer?.value ?? 'inline-size') as LmGrid['container'];
  if (gridStatus) {
    gridStatus.textContent = `${gridDemo.gap} · ${
      gridDemo.columns ? `${gridDemo.columns} fixed columns` : `auto-fit from ${gridDemo.min}`
    } · container ${gridDemo.container}`;
  }
}

for (const select of [gridGap, gridColumns, gridMin, gridContainer]) {
  select?.addEventListener('lm-change', updateGridDemo);
}
updateGridDemo();

const pageGridDemo = document.querySelector<LmPageGrid>('#page-grid-demo');
const pageGridMain = document.querySelector<HTMLElement>('#page-grid-main');
const pageGridAside = document.querySelector<HTMLElement>('#page-grid-aside');
const pageGridGap = document.querySelector<LmSelect>('#page-grid-gap');
const pageGridSpanMain = document.querySelector<LmSelect>('#page-grid-span-main');
const pageGridSpanAside = document.querySelector<LmSelect>('#page-grid-span-aside');
const pageGridContainer = document.querySelector<LmSelect>('#page-grid-container');
const pageGridStatus = document.querySelector<HTMLElement>('#page-grid-status');

function updatePageGridDemo(): void {
  if (!pageGridDemo) return;
  if (pageGridGap?.value) pageGridDemo.setAttribute('gap', pageGridGap.value);
  else pageGridDemo.removeAttribute('gap');
  pageGridDemo.container = (pageGridContainer?.value ?? 'inline-size') as LmPageGrid['container'];
  pageGridMain?.setAttribute('data-span', pageGridSpanMain?.value || '8');
  pageGridAside?.setAttribute('data-span', pageGridSpanAside?.value || '4');
  if (pageGridMain) pageGridMain.textContent = `Main · span ${pageGridSpanMain?.value || '8'}`;
  if (pageGridAside) pageGridAside.textContent = `Aside · span ${pageGridSpanAside?.value || '4'}`;
  if (pageGridStatus) {
    pageGridStatus.textContent = `${pageGridGap?.value || 'mode gap'} · main ${
      pageGridSpanMain?.value || '8'
    } · aside ${pageGridSpanAside?.value || '4'} · container ${pageGridDemo.container} · use the toolbar viewport control to switch mode`;
  }
}

for (const select of [pageGridGap, pageGridSpanMain, pageGridSpanAside, pageGridContainer]) {
  select?.addEventListener('lm-change', updatePageGridDemo);
}
updatePageGridDemo();

const breadcrumbDemo = document.querySelector<LmBreadcrumb>('#breadcrumb-demo');
const breadcrumbLibrary = document.querySelector<LmBreadcrumbItem>('#breadcrumb-library');
const breadcrumbLabel = document.querySelector<LmSelect>('#breadcrumb-label');
const breadcrumbSeparator = document.querySelector<LmSelect>('#breadcrumb-separator');
const breadcrumbAutoCurrent = document.querySelector<LmSelect>('#breadcrumb-auto-current');
const breadcrumbItemSeparator = document.querySelector<LmSelect>('#breadcrumb-item-separator');
const breadcrumbStatus = document.querySelector<HTMLElement>('#breadcrumb-status');

function updateBreadcrumbDemo(): void {
  if (!breadcrumbDemo) return;
  breadcrumbDemo.label = breadcrumbLabel?.value || 'Breadcrumb';
  breadcrumbDemo.separator = breadcrumbSeparator?.value || '›';
  breadcrumbDemo.autoCurrent = breadcrumbAutoCurrent?.value !== 'no';
  if (breadcrumbLibrary) breadcrumbLibrary.separator = breadcrumbItemSeparator?.value || '';
  if (breadcrumbStatus) {
    breadcrumbStatus.textContent = `${breadcrumbDemo.label} · separator ${breadcrumbDemo.separator} · ${
      breadcrumbDemo.autoCurrent ? 'auto current' : 'manual current'
    } · item ${breadcrumbLibrary?.separator || 'default'} separator`;
  }
}

for (const select of [
  breadcrumbLabel,
  breadcrumbSeparator,
  breadcrumbAutoCurrent,
  breadcrumbItemSeparator,
]) {
  select?.addEventListener('lm-change', updateBreadcrumbDemo);
}
updateBreadcrumbDemo();

const paginationDemo = document.querySelector<LmPagination>('#pagination-config-demo');
const paginationPage = document.querySelector<LmSelect>('#pagination-page');
const paginationTotal = document.querySelector<LmSelect>('#pagination-total');
const paginationSiblings = document.querySelector<LmSelect>('#pagination-siblings');
const paginationBoundary = document.querySelector<LmSelect>('#pagination-boundary');
const paginationDisabled = document.querySelector<LmSelect>('#pagination-disabled');
const paginationConfigLabel = document.querySelector<LmSelect>('#pagination-label');
const paginationConfigStatus = document.querySelector<HTMLElement>('#pagination-config-status');

function updatePaginationDemo(): void {
  if (!paginationDemo) return;
  paginationDemo.total = Number(paginationTotal?.value || 12);
  paginationDemo.page = Number(paginationPage?.value || 1);
  paginationDemo.siblings = Number(paginationSiblings?.value || 1);
  paginationDemo.boundary = Number(paginationBoundary?.value || 1);
  paginationDemo.disabled = paginationDisabled?.value === 'yes';
  paginationDemo.label = paginationConfigLabel?.value || 'Pages';
  if (paginationConfigStatus) {
    const requested = Number(paginationPage?.value || 1);
    const shownPage = Math.min(Math.max(requested, 1), paginationDemo.total);
    paginationConfigStatus.textContent = `page ${shownPage}/${paginationDemo.total} · ${
      paginationDemo.siblings
    } siblings · ${paginationDemo.boundary} boundary · ${
      paginationDemo.disabled ? 'disabled' : 'enabled'
    } · ${paginationDemo.label} · ${paginationDemo.items.length} items`;
  }
}

for (const select of [
  paginationPage,
  paginationTotal,
  paginationSiblings,
  paginationBoundary,
  paginationDisabled,
  paginationConfigLabel,
]) {
  select?.addEventListener('lm-change', updatePaginationDemo);
}
updatePaginationDemo();

const accordionDemo = document.querySelector<LmAccordion>('#accordion-demo');
const accordionShipping = document.querySelector<LmDetails>('#details-shipping');
const accordionReturns = document.querySelector<LmDetails>('#details-returns');
const accordionSupport = document.querySelector<LmDetails>('#details-support');
const accordionMultiple = document.querySelector<LmSelect>('#accordion-multiple');
const accordionOpen = document.querySelector<LmSelect>('#accordion-open');
const accordionDisabled = document.querySelector<LmSelect>('#accordion-disabled');
const accordionStatus = document.querySelector<HTMLElement>('#accordion-status');

function updateAccordionDemo(): void {
  if (!accordionDemo) return;
  accordionDemo.multiple = accordionMultiple?.value === 'yes';
  for (const [key, details] of [
    ['shipping', accordionShipping],
    ['returns', accordionReturns],
    ['support', accordionSupport],
  ] as const) {
    if (!details) continue;
    details.open = accordionOpen?.value === key;
    details.disabled = accordionDisabled?.value === key;
  }
  if (accordionStatus) {
    accordionStatus.textContent = `${accordionDemo.multiple ? 'multiple' : 'single'} · open ${
      accordionOpen?.value || 'none'
    } · disabled ${accordionDisabled?.value || 'none'}`;
  }
}

for (const select of [accordionMultiple, accordionOpen, accordionDisabled]) {
  select?.addEventListener('lm-change', updateAccordionDemo);
}
updateAccordionDemo();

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

const popoverDemo = document.querySelector<LmPopover>('#popover-config-demo');
const popoverTrigger = document.querySelector<LmSelect>('#popover-trigger');
const popoverPlacement = document.querySelector<LmSelect>('#popover-placement');
const popoverPresentation = document.querySelector<LmSelect>('#popover-presentation');
const popoverModal = document.querySelector<LmSelect>('#popover-modal');
const popoverOffset = document.querySelector<LmSelect>('#popover-offset');
const popoverDisabled = document.querySelector<LmSelect>('#popover-disabled');
const popoverLabel = document.querySelector<LmSelect>('#popover-label');
const popoverStatus = document.querySelector<HTMLElement>('#popover-status');

function updatePopoverDemo(): void {
  if (!popoverDemo) return;
  popoverDemo.trigger = (popoverTrigger?.value ?? 'click') as LmPopover['trigger'];
  popoverDemo.placement = (popoverPlacement?.value ?? 'bottom-start') as LmPopover['placement'];
  popoverDemo.presentation = (popoverPresentation?.value ?? 'auto') as LmPopover['presentation'];
  popoverDemo.modal = popoverModal?.value === 'auto' ? undefined : popoverModal?.value === 'true';
  popoverDemo.offset = Number(popoverOffset?.value || 8);
  popoverDemo.disabled = popoverDisabled?.value === 'yes';
  popoverDemo.ariaLabel = popoverLabel?.value || 'Filters';
  if (popoverStatus) {
    popoverStatus.textContent = `${popoverDemo.trigger} · ${popoverDemo.placement} · ${
      popoverDemo.presentation
    } · modal ${popoverDemo.modal === undefined ? 'auto' : popoverDemo.modal} · ${
      popoverDemo.offset
    } px · ${popoverDemo.disabled ? 'disabled' : 'enabled'} · ${popoverDemo.ariaLabel}`;
  }
}

for (const select of [
  popoverTrigger,
  popoverPlacement,
  popoverPresentation,
  popoverModal,
  popoverOffset,
  popoverDisabled,
  popoverLabel,
]) {
  select?.addEventListener('lm-change', updatePopoverDemo);
}
updatePopoverDemo();

document.querySelector('#popover-toggle')?.addEventListener('click', () => {
  popoverDemo?.toggle();
});

popoverDemo?.addEventListener('lm-open', (event) => {
  if (popoverStatus) {
    popoverStatus.textContent = `open · ${(event as CustomEvent).detail.presentation}`;
  }
});
popoverDemo?.addEventListener('lm-close', (event) => {
  if (popoverStatus) {
    popoverStatus.textContent = `close · ${(event as CustomEvent).detail.presentation}`;
  }
});

const dialogDemo = document.querySelector<LmDialog>('#dialog-config-demo');
const dialogLayout = document.querySelector<LmSelect>('#dialog-layout');
const dialogLabel = document.querySelector<LmSelect>('#dialog-label');
const dialogDismissible = document.querySelector<LmSelect>('#dialog-dismissible');
const dialogOpen = document.querySelector<LmSelect>('#dialog-open');
const dialogStatus = document.querySelector<HTMLElement>('#dialog-status');

function updateDialogDemo(): void {
  if (!dialogDemo) return;
  dialogDemo.layout = (dialogLayout?.value ?? 'dialog') as LmDialog['layout'];
  dialogDemo.label = dialogLabel?.value || 'Delete account';
  dialogDemo.dismissible = dialogDismissible?.value === 'yes';
  const shouldOpen = dialogOpen?.value === 'yes';
  if (shouldOpen && !dialogDemo.open) dialogDemo.show();
  else if (!shouldOpen && dialogDemo.open) dialogDemo.hide();
  if (dialogStatus && !dialogDemo.open) {
    dialogStatus.textContent = `${dialogDemo.layout} · ${dialogDemo.label} · ${
      dialogDemo.dismissible ? 'dismissible' : 'fixed'
    } · closed`;
  }
}

for (const select of [dialogLayout, dialogLabel, dialogDismissible, dialogOpen]) {
  select?.addEventListener('lm-change', updateDialogDemo);
}
updateDialogDemo();

dialogDemo?.addEventListener('lm-open', (event) => {
  if (dialogOpen) dialogOpen.value = 'yes';
  if (dialogStatus) dialogStatus.textContent = `open · ${(event as CustomEvent).detail.layout}`;
});
dialogDemo?.addEventListener('lm-close', (event) => {
  if (dialogOpen) dialogOpen.value = 'no';
  if (dialogStatus) dialogStatus.textContent = `close · ${(event as CustomEvent).detail.reason}`;
});
document
  .querySelector('#dialog-config-cancel')
  ?.addEventListener('click', () => dialogDemo?.hide());
document
  .querySelector('#dialog-config-confirm')
  ?.addEventListener('click', () => dialogDemo?.hide());

const drawerDemo = document.querySelector<LmDrawer>('#drawer-config-demo');
const drawerPlacement = document.querySelector<LmSelect>('#drawer-placement');
const drawerSize = document.querySelector<LmSelect>('#drawer-size');
const drawerLabel = document.querySelector<LmSelect>('#drawer-label');
const drawerDismissible = document.querySelector<LmSelect>('#drawer-dismissible');
const drawerOpen = document.querySelector<LmSelect>('#drawer-open');
const drawerStatus = document.querySelector<HTMLElement>('#drawer-status');

function updateDrawerDemo(): void {
  if (!drawerDemo) return;
  drawerDemo.placement = (drawerPlacement?.value ?? 'end') as LmDrawer['placement'];
  drawerDemo.size = (drawerSize?.value ?? 'md') as LmDrawer['size'];
  drawerDemo.label = drawerLabel?.value || 'Filters';
  drawerDemo.dismissible = drawerDismissible?.value === 'yes';
  const shouldOpen = drawerOpen?.value === 'yes';
  if (shouldOpen && !drawerDemo.open) drawerDemo.show();
  else if (!shouldOpen && drawerDemo.open) drawerDemo.hide();
  if (drawerStatus && !drawerDemo.open) {
    drawerStatus.textContent = `${drawerDemo.placement} · ${drawerDemo.size} · ${
      drawerDemo.label
    } · ${drawerDemo.dismissible ? 'dismissible' : 'fixed'} · closed`;
  }
}

for (const select of [drawerPlacement, drawerSize, drawerLabel, drawerDismissible, drawerOpen]) {
  select?.addEventListener('lm-change', updateDrawerDemo);
}
updateDrawerDemo();

drawerDemo?.addEventListener('lm-open', (event) => {
  if (drawerOpen) drawerOpen.value = 'yes';
  if (drawerStatus) {
    const detail = (event as CustomEvent<{ placement: string; size: string }>).detail;
    drawerStatus.textContent = `open · ${detail.placement} · ${detail.size}`;
  }
});
drawerDemo?.addEventListener('lm-close', (event) => {
  if (drawerOpen) drawerOpen.value = 'no';
  if (drawerStatus) drawerStatus.textContent = `close · ${(event as CustomEvent).detail.reason}`;
});
document.querySelector('#drawer-config-close')?.addEventListener('click', () => drawerDemo?.hide());

const toastDemo = document.querySelector<LmToast>('#toasts');
const toastPosition = document.querySelector<LmSelect>('#toast-position');
const toastMax = document.querySelector<LmSelect>('#toast-max');
const toastDuration = document.querySelector<LmSelect>('#toast-duration');
const toastTone = document.querySelector<LmSelect>('#toast-tone');
const toastDismissible = document.querySelector<LmSelect>('#toast-dismissible');
const toastAction = document.querySelector<LmSelect>('#toast-config-action');
const toastConfigStatus = document.querySelector<HTMLElement>('#toast-config-status');

function updateToastDemo(): void {
  if (!toastDemo) return;
  toastDemo.position = (toastPosition?.value ?? 'bottom-end') as LmToast['position'];
  toastDemo.max = Number(toastMax?.value || 4);
  toastDemo.duration = Number(toastDuration?.value || 5000);
  if (toastConfigStatus) {
    toastConfigStatus.textContent = `${toastDemo.position} · max ${toastDemo.max} · ${
      toastDemo.duration ? `${toastDemo.duration} ms` : 'persistent'
    } · ${toastDemo.toasts.length} visible`;
  }
}

for (const select of [
  toastPosition,
  toastMax,
  toastDuration,
  toastTone,
  toastDismissible,
  toastAction,
]) {
  select?.addEventListener('lm-change', updateToastDemo);
}
updateToastDemo();

toastDemo?.addEventListener('lm-close', () => updateToastDemo());
document.querySelector('#toast-config-show')?.addEventListener('click', () => {
  if (!toastDemo) return;
  const duration = Number(toastDuration?.value || 5000);
  toastDemo.show({
    message: 'Changes saved.',
    tone: (toastTone?.value ?? 'success') as 'neutral' | 'success' | 'warning' | 'danger',
    duration,
    dismissible: toastDismissible?.value === 'yes',
    ...(toastAction?.value === 'yes'
      ? {
          action: {
            label: 'Undo',
            onSelect: () => {
              if (toastConfigStatus) toastConfigStatus.textContent = 'Undo selected';
            },
          },
        }
      : {}),
  });
  if (toastConfigStatus) {
    toastConfigStatus.textContent = `shown · ${toastTone?.value} · ${toastDemo.toasts.length} visible`;
  }
});
document.querySelector('#toast-config-clear')?.addEventListener('click', () => {
  toastDemo?.dismissAll();
  if (toastConfigStatus) toastConfigStatus.textContent = 'all toasts dismissed';
});

const tooltipDemo = document.querySelector<LmTooltip>('#tooltip-config-demo');
const tooltipContent = document.querySelector<LmSelect>('#tooltip-content');
const tooltipTrigger = document.querySelector<LmSelect>('#tooltip-trigger');
const tooltipPlacement = document.querySelector<LmSelect>('#tooltip-placement');
const tooltipOpenDelay = document.querySelector<LmSelect>('#tooltip-open-delay');
const tooltipCloseDelay = document.querySelector<LmSelect>('#tooltip-close-delay');
const tooltipDisabled = document.querySelector<LmSelect>('#tooltip-disabled');
const tooltipOpen = document.querySelector<LmSelect>('#tooltip-open');
const tooltipStatus = document.querySelector<HTMLElement>('#tooltip-status');

function updateTooltipDemo(): void {
  if (!tooltipDemo) return;
  tooltipDemo.content = tooltipContent?.value || '';
  tooltipDemo.trigger = (tooltipTrigger?.value ?? 'hover') as LmTooltip['trigger'];
  tooltipDemo.placement = (tooltipPlacement?.value ?? 'top') as LmTooltip['placement'];
  tooltipDemo.openDelay = Number(tooltipOpenDelay?.value || 150);
  tooltipDemo.closeDelay = Number(tooltipCloseDelay?.value || 100);
  tooltipDemo.disabled = tooltipDisabled?.value === 'yes';
  const shouldOpen = tooltipOpen?.value === 'yes';
  if (shouldOpen && !tooltipDemo.open) tooltipDemo.show();
  else if (!shouldOpen && tooltipDemo.open) tooltipDemo.hide();
  if (tooltipStatus && !tooltipDemo.open) {
    tooltipStatus.textContent = `${tooltipDemo.content} · ${tooltipDemo.trigger} · ${
      tooltipDemo.placement
    } · ${tooltipDemo.openDelay}/${tooltipDemo.closeDelay} ms · ${
      tooltipDemo.disabled ? 'disabled' : 'enabled'
    } · closed`;
  }
}

for (const select of [
  tooltipContent,
  tooltipTrigger,
  tooltipPlacement,
  tooltipOpenDelay,
  tooltipCloseDelay,
  tooltipDisabled,
  tooltipOpen,
]) {
  select?.addEventListener('lm-change', updateTooltipDemo);
}
updateTooltipDemo();

tooltipDemo?.addEventListener('lm-open', () => {
  if (tooltipOpen) tooltipOpen.value = 'yes';
  if (tooltipStatus) tooltipStatus.textContent = `open · ${tooltipDemo.content}`;
});
tooltipDemo?.addEventListener('lm-close', () => {
  if (tooltipOpen) tooltipOpen.value = 'no';
  if (tooltipStatus) tooltipStatus.textContent = `close · ${tooltipDemo.content}`;
});

const windowDemo = document.querySelector<LmWindow>('#window-config-demo');
const windowOpen = document.querySelector<LmSelect>('#window-open');
const windowHeading = document.querySelector<LmSelect>('#window-heading');
const windowWidth = document.querySelector<LmSelect>('#window-width');
const windowHeight = document.querySelector<LmSelect>('#window-height');
const windowControls = document.querySelector<LmSelect>('#window-controls');
const windowNoHeader = document.querySelector<LmSelect>('#window-no-header');
const windowMaximized = document.querySelector<LmSelect>('#window-maximized');
const windowMinimized = document.querySelector<LmSelect>('#window-minimized');
const windowStatus = document.querySelector<HTMLElement>('#window-status');

function updateWindowDemo(): void {
  if (!windowDemo) return;
  const controls = windowControls?.value ?? 'all';
  windowDemo.width = Number(windowWidth?.value || 360);
  windowDemo.height = Number(windowHeight?.value || 240);
  windowDemo.heading = windowHeading?.value ?? '';
  windowDemo.label = windowDemo.heading ? '' : 'Drawing tools';
  windowDemo.closable = controls !== 'no-close' && controls !== 'fixed';
  windowDemo.resizable = controls !== 'no-resize' && controls !== 'fixed';
  windowDemo.movable = controls !== 'no-move' && controls !== 'fixed';
  windowDemo.maximizable = controls !== 'fixed';
  windowDemo.minimizable = controls !== 'fixed';
  windowDemo.noHeader = windowNoHeader?.value === 'yes';
  windowDemo.maximized = windowMaximized?.value === 'yes';
  windowDemo.minimized = windowMinimized?.value === 'yes';
  const shouldOpen = windowOpen?.value === 'yes';
  if (shouldOpen && !windowDemo.open) {
    windowDemo.center();
    windowDemo.open = true;
  } else if (!shouldOpen && windowDemo.open) {
    windowDemo.close();
  }
  if (windowStatus) {
    windowStatus.textContent = `${windowDemo.open ? 'open' : 'closed'} · ${
      windowDemo.heading || windowDemo.label
    } · ${windowDemo.width}×${windowDemo.height} · ${
      windowDemo.maximized ? 'maximized' : windowDemo.minimized ? 'minimized' : 'normal'
    } · ${controls} · ${windowDemo.noHeader ? 'no header' : 'header'}`;
  }
}

for (const select of [
  windowOpen,
  windowHeading,
  windowWidth,
  windowHeight,
  windowControls,
  windowNoHeader,
  windowMaximized,
  windowMinimized,
]) {
  select?.addEventListener('lm-change', updateWindowDemo);
}
updateWindowDemo();

document.querySelector('#window-center')?.addEventListener('click', () => {
  windowDemo?.center();
});
windowDemo?.addEventListener('lm-move', () => {
  if (windowStatus) {
    windowStatus.textContent = `moved · ${Math.round(windowDemo.x)} / ${Math.round(windowDemo.y)}`;
  }
});
windowDemo?.addEventListener('lm-resize', (event) => {
  if (windowStatus) {
    const detail = (event as CustomEvent<{ width: number; height: number }>).detail;
    windowStatus.textContent = `resized · ${Math.round(detail.width)}×${Math.round(detail.height)}`;
  }
});
windowDemo?.addEventListener('lm-close', () => {
  if (windowOpen) windowOpen.value = 'no';
  updateWindowDemo();
});

const datePickerDemo = document.querySelector<LmDatePicker>('#date-picker-demo');
const datePickerPresentation = document.querySelector<LmSelect>('#date-picker-presentation');
const datePickerConfirmation = document.querySelector<LmSelect>('#date-picker-confirmation');
const datePickerValue = document.querySelector<LmSelect>('#date-picker-value');
const datePickerLocale = document.querySelector<LmSelect>('#date-picker-locale');
const datePickerState = document.querySelector<LmSelect>('#date-picker-state');
const datePickerConstraints = document.querySelector<LmSelect>('#date-picker-constraints');
const datePickerPlaceholder = document.querySelector<LmSelect>('#date-picker-placeholder');
const datePickerHelp = document.querySelector<LmSelect>('#date-picker-help');
const datePickerStatus = document.querySelector<HTMLElement>('#date-picker-status');

function updateDatePickerDemo(): void {
  if (!datePickerDemo) return;
  const state = datePickerState?.value ?? 'normal';
  const constraints = (datePickerConstraints?.value ?? 'none').split('|');
  datePickerDemo.presentation = (datePickerPresentation?.value ??
    'auto') as LmDatePicker['presentation'];
  datePickerDemo.confirmation = (datePickerConfirmation?.value ??
    'auto') as LmDatePicker['confirmation'];
  datePickerDemo.value = datePickerValue?.value || '';
  datePickerDemo.locale = datePickerLocale?.value || '';
  datePickerDemo.min = constraints.length === 2 ? constraints[0]! : '';
  datePickerDemo.max = constraints.length === 2 ? constraints[1]! : '';
  datePickerDemo.placeholder = datePickerPlaceholder?.value || '';
  datePickerDemo.helpText = datePickerHelp?.value || '';
  datePickerDemo.required = state === 'required';
  datePickerDemo.disabled = state === 'disabled';
  datePickerDemo.invalid = state === 'invalid';
  if (datePickerStatus) {
    datePickerStatus.textContent = `${datePickerDemo.presentation} · ${datePickerDemo.confirmation} · ${
      datePickerDemo.value || 'no value'
    } · ${datePickerDemo.locale || 'active locale'} · ${
      datePickerDemo.min || datePickerDemo.max
        ? `${datePickerDemo.min || '—'} → ${datePickerDemo.max || '—'}`
        : 'no constraints'
    } · ${datePickerDemo.placeholder || 'no placeholder'} · ${
      datePickerDemo.helpText ? 'help' : 'no help'
    } · ${state}`;
  }
}

for (const select of [
  datePickerPresentation,
  datePickerConfirmation,
  datePickerValue,
  datePickerLocale,
  datePickerState,
  datePickerConstraints,
  datePickerPlaceholder,
  datePickerHelp,
]) {
  select?.addEventListener('lm-change', updateDatePickerDemo);
}
updateDatePickerDemo();

const rangePickerDemo = document.querySelector<LmDateRangePicker>('#range-picker-demo');
const rangePickerPresentation = document.querySelector<LmSelect>('#range-picker-presentation');
const rangePickerConfirmation = document.querySelector<LmSelect>('#range-picker-confirmation');
const rangePickerStart = document.querySelector<LmSelect>('#range-picker-start');
const rangePickerEnd = document.querySelector<LmSelect>('#range-picker-end');
const rangePickerState = document.querySelector<LmSelect>('#range-picker-state');
const rangePickerConstraints = document.querySelector<LmSelect>('#range-picker-constraints');
const rangePickerPlaceholder = document.querySelector<LmSelect>('#range-picker-placeholder');
const rangePickerHelp = document.querySelector<LmSelect>('#range-picker-help');
const rangePickerStatus = document.querySelector<HTMLElement>('#range-picker-status');

function updateRangePickerDemo(): void {
  if (!rangePickerDemo) return;
  const state = rangePickerState?.value ?? 'normal';
  const constraints = (rangePickerConstraints?.value ?? 'none').split('|');
  rangePickerDemo.presentation = (rangePickerPresentation?.value ??
    'auto') as LmDateRangePicker['presentation'];
  rangePickerDemo.confirmation = (rangePickerConfirmation?.value ??
    'auto') as LmDateRangePicker['confirmation'];
  rangePickerDemo.start = rangePickerStart?.value || '';
  rangePickerDemo.end = rangePickerEnd?.value || '';
  rangePickerDemo.min = constraints.length === 2 ? constraints[0]! : '';
  rangePickerDemo.max = constraints.length === 2 ? constraints[1]! : '';
  rangePickerDemo.placeholder = rangePickerPlaceholder?.value || '';
  rangePickerDemo.helpText = rangePickerHelp?.value || '';
  rangePickerDemo.required = state === 'required';
  rangePickerDemo.disabled = state === 'disabled';
  rangePickerDemo.invalid = state === 'invalid';
  if (rangePickerStatus) {
    rangePickerStatus.textContent = `${rangePickerDemo.presentation} · ${
      rangePickerDemo.confirmation
    } · ${rangePickerDemo.start || '—'} → ${rangePickerDemo.end || '—'} · ${
      rangePickerDemo.min || rangePickerDemo.max
        ? `${rangePickerDemo.min || '—'} → ${rangePickerDemo.max || '—'}`
        : 'no constraints'
    } · ${rangePickerDemo.placeholder || 'no placeholder'} · ${
      rangePickerDemo.helpText ? 'help' : 'no help'
    } · ${state}`;
  }
}

for (const select of [
  rangePickerPresentation,
  rangePickerConfirmation,
  rangePickerStart,
  rangePickerEnd,
  rangePickerState,
  rangePickerConstraints,
  rangePickerPlaceholder,
  rangePickerHelp,
]) {
  select?.addEventListener('lm-change', updateRangePickerDemo);
}
updateRangePickerDemo();

const timePickerDemo = document.querySelector<LmTimePicker>('#time-picker-demo');
const timePickerPresentation = document.querySelector<LmSelect>('#time-picker-presentation');
const timePickerConfirmation = document.querySelector<LmSelect>('#time-picker-confirmation');
const timePickerPrecision = document.querySelector<LmSelect>('#time-picker-precision');
const timePickerStep = document.querySelector<LmSelect>('#time-picker-step');
const timePickerHourFormat = document.querySelector<LmSelect>('#time-picker-hour-format');
const timePickerState = document.querySelector<LmSelect>('#time-picker-state');
const timePickerConstraints = document.querySelector<LmSelect>('#time-picker-constraints');
const timePickerPlaceholder = document.querySelector<LmSelect>('#time-picker-placeholder');
const timePickerHelp = document.querySelector<LmSelect>('#time-picker-help');
const timePickerStatus = document.querySelector<HTMLElement>('#time-picker-status');

function updateTimePickerDemo(): void {
  if (!timePickerDemo) return;
  const state = timePickerState?.value ?? 'normal';
  const precision = (timePickerPrecision?.value ?? 'minute') as LmTimePicker['precision'];
  const constraints = (timePickerConstraints?.value ?? 'none').split('|');
  timePickerDemo.presentation = (timePickerPresentation?.value ??
    'auto') as LmTimePicker['presentation'];
  timePickerDemo.confirmation = (timePickerConfirmation?.value ??
    'auto') as LmTimePicker['confirmation'];
  timePickerDemo.precision = precision;
  timePickerDemo.step = Number(timePickerStep?.value || 15);
  timePickerDemo.hourFormat = (timePickerHourFormat?.value ?? 'auto') as LmTimePicker['hourFormat'];
  timePickerDemo.min = constraints.length === 2 ? constraints[0]! : '';
  timePickerDemo.max = constraints.length === 2 ? constraints[1]! : '';
  timePickerDemo.placeholder = timePickerPlaceholder?.value || '';
  timePickerDemo.helpText = timePickerHelp?.value || '';
  if (!timePickerDemo.value) {
    timePickerDemo.value = precision === 'second' ? '09:30:00' : '09:30';
  }
  timePickerDemo.required = state === 'required';
  timePickerDemo.disabled = state === 'disabled';
  timePickerDemo.invalid = state === 'invalid';
  if (timePickerStatus) {
    timePickerStatus.textContent = `${timePickerDemo.presentation} · ${
      timePickerDemo.confirmation
    } · ${precision} · step ${timePickerDemo.step} · ${
      timePickerDemo.hourFormat
    } h · ${timePickerDemo.min || timePickerDemo.max ? `${timePickerDemo.min || '—'} → ${timePickerDemo.max || '—'}` : 'no constraints'} · ${
      timePickerDemo.placeholder || 'no placeholder'
    } · ${timePickerDemo.helpText ? 'help' : 'no help'} · ${timePickerDemo.value} · ${state}`;
  }
}

for (const select of [
  timePickerPresentation,
  timePickerConfirmation,
  timePickerPrecision,
  timePickerStep,
  timePickerHourFormat,
  timePickerState,
  timePickerConstraints,
  timePickerPlaceholder,
  timePickerHelp,
]) {
  select?.addEventListener('lm-change', updateTimePickerDemo);
}
updateTimePickerDemo();

const zonePickerDemo = document.querySelector<LmTimeZonePicker>('#zone-picker-demo');
const zonePickerPresentation = document.querySelector<LmSelect>('#zone-picker-presentation');
const zonePickerConfirmation = document.querySelector<LmSelect>('#zone-picker-confirmation');
const zonePickerValue = document.querySelector<LmSelect>('#zone-picker-value');
const zonePickerLabelFormat = document.querySelector<LmSelect>('#zone-picker-label-format');
const zonePickerShowOffset = document.querySelector<LmSelect>('#zone-picker-show-offset');
const zonePickerState = document.querySelector<LmSelect>('#zone-picker-state');
const zonePickerPlaceholder = document.querySelector<LmSelect>('#zone-picker-placeholder');
const zonePickerHelp = document.querySelector<LmSelect>('#zone-picker-help');
const zonePickerStatus = document.querySelector<HTMLElement>('#zone-picker-status');

function updateZonePickerDemo(): void {
  if (!zonePickerDemo) return;
  const state = zonePickerState?.value ?? 'normal';
  zonePickerDemo.presentation = (zonePickerPresentation?.value ??
    'auto') as LmTimeZonePicker['presentation'];
  zonePickerDemo.confirmation = (zonePickerConfirmation?.value ??
    'auto') as LmTimeZonePicker['confirmation'];
  zonePickerDemo.value = zonePickerValue?.value || '';
  zonePickerDemo.labelFormat = (zonePickerLabelFormat?.value ??
    'full') as LmTimeZonePicker['labelFormat'];
  zonePickerDemo.showOffset = zonePickerShowOffset?.value === 'yes';
  zonePickerDemo.placeholder = zonePickerPlaceholder?.value || '';
  zonePickerDemo.helpText = zonePickerHelp?.value || '';
  zonePickerDemo.required = state === 'required';
  zonePickerDemo.disabled = state === 'disabled';
  zonePickerDemo.invalid = state === 'invalid';
  if (zonePickerStatus) {
    zonePickerStatus.textContent = `${zonePickerDemo.presentation} · ${
      zonePickerDemo.confirmation
    } · ${zonePickerDemo.value || 'no zone'} · ${zonePickerDemo.labelFormat} · ${
      zonePickerDemo.showOffset ? 'offset shown' : 'no offset'
    } · ${zonePickerDemo.placeholder || 'no placeholder'} · ${
      zonePickerDemo.helpText ? 'help' : 'no help'
    } · ${state}`;
  }
}

for (const select of [
  zonePickerPresentation,
  zonePickerConfirmation,
  zonePickerValue,
  zonePickerLabelFormat,
  zonePickerShowOffset,
  zonePickerState,
  zonePickerPlaceholder,
  zonePickerHelp,
]) {
  select?.addEventListener('lm-change', updateZonePickerDemo);
}
updateZonePickerDemo();

const colorPickerDemo = document.querySelector<LmColorPicker>('#color-picker-demo');
const colorPickerPresentation = document.querySelector<LmSelect>('#color-picker-presentation');
const colorPickerConfirmation = document.querySelector<LmSelect>('#color-picker-confirmation');
const colorPickerFormat = document.querySelector<LmSelect>('#color-picker-format');
const colorPickerAlpha = document.querySelector<LmSelect>('#color-picker-alpha');
const colorPickerValue = document.querySelector<LmSelect>('#color-picker-value');
const colorPickerState = document.querySelector<LmSelect>('#color-picker-state');
const colorPickerPlaceholder = document.querySelector<LmSelect>('#color-picker-placeholder');
const colorPickerHelp = document.querySelector<LmSelect>('#color-picker-help');
const colorPickerStatus = document.querySelector<HTMLElement>('#color-picker-status');
let colorStatusVersion = 0;

function updateColorPickerDemo(): void {
  if (!colorPickerDemo) return;
  const state = colorPickerState?.value ?? 'normal';
  colorPickerDemo.presentation = (colorPickerPresentation?.value ??
    'auto') as LmColorPicker['presentation'];
  colorPickerDemo.confirmation = (colorPickerConfirmation?.value ??
    'auto') as LmColorPicker['confirmation'];
  colorPickerDemo.format = (colorPickerFormat?.value ?? 'hex') as LmColorPicker['format'];
  colorPickerDemo.alpha = colorPickerAlpha?.value === 'yes';
  colorPickerDemo.value = colorPickerValue?.value || '';
  colorPickerDemo.presets = ['#16181d', '#4666e0', '#16a34a', '#dc2626'];
  colorPickerDemo.placeholder = colorPickerPlaceholder?.value || '';
  colorPickerDemo.helpText = colorPickerHelp?.value || '';
  colorPickerDemo.required = state === 'required';
  colorPickerDemo.disabled = state === 'disabled';
  colorPickerDemo.invalid = state === 'invalid';
  const version = ++colorStatusVersion;
  void colorPickerDemo.updateComplete.then(() => {
    if (!colorPickerStatus || version !== colorStatusVersion) return;
    colorPickerStatus.textContent = `${colorPickerDemo.presentation} · ${
      colorPickerDemo.confirmation
    } · ${colorPickerDemo.format} · ${colorPickerDemo.alpha ? 'alpha' : 'opaque'} · ${
      colorPickerDemo.value || 'no color'
    } · ${colorPickerDemo.placeholder || 'no placeholder'} · ${
      colorPickerDemo.helpText ? 'help' : 'no help'
    } · ${state}`;
  });
}

for (const select of [
  colorPickerPresentation,
  colorPickerConfirmation,
  colorPickerFormat,
  colorPickerAlpha,
  colorPickerValue,
  colorPickerState,
  colorPickerPlaceholder,
  colorPickerHelp,
]) {
  select?.addEventListener('lm-change', updateColorPickerDemo);
}
updateColorPickerDemo();

const routerDemo = document.querySelector('router-demo');
const routerPath = document.querySelector<LmSelect>('#router-path');
const routerStatus = document.querySelector<HTMLElement>('#router-status');

function keepPlaygroundRoute(): void {
  if (window.location.hash === '#/router') return;
  const target = `${window.location.pathname}${window.location.search}#/router`;
  window.history.replaceState(window.history.state, '', target);
}

routerDemo?.addEventListener('click', () => {
  window.setTimeout(keepPlaygroundRoute, 0);
});

routerPath?.addEventListener('lm-change', () => {
  const path = routerPath?.value || '/';
  const link = routerDemo?.shadowRoot?.querySelector<HTMLAnchorElement>(`a[href="${path}"]`);
  link?.click();
  if (routerStatus) routerStatus.textContent = `navigating to ${path}`;
});

const primitivesDemo = document.querySelector<HTMLElement>('#primitives-demo');
const primitivesIcon = document.querySelector<LmSelect>('#primitives-icon');
const primitivesIconSize = document.querySelector<LmSelect>('#primitives-icon-size');
const primitivesIconLabel = document.querySelector<LmSelect>('#primitives-icon-label');
const primitivesSpinnerSize = document.querySelector<LmSelect>('#primitives-spinner-size');
const primitivesSpinnerLabel = document.querySelector<LmSelect>('#primitives-spinner-label');
const primitivesButtonVariant = document.querySelector<LmSelect>('#primitives-button-variant');
const primitivesStatus = document.querySelector<HTMLElement>('#primitives-status');

function updatePrimitivesDemo(): void {
  if (!primitivesDemo) return;
  primitivesDemo.replaceChildren();

  const icon = document.createElement('lm-icon') as LmIcon;
  icon.name = primitivesIcon?.value || 'search';
  icon.size = (primitivesIconSize?.value ?? 'md') as LmIcon['size'];
  icon.label = primitivesIconLabel?.value === 'none' ? '' : primitivesIconLabel?.value || '';

  const spinner = document.createElement('lm-spinner') as LmSpinner;
  spinner.size = (primitivesSpinnerSize?.value ?? 'md') as LmSpinner['size'];
  spinner.label = primitivesSpinnerLabel?.value || 'Loading';

  const button = document.createElement('lm-button') as LmButton;
  button.variant = (primitivesButtonVariant?.value ?? 'solid') as LmButton['variant'];
  const buttonIcon = document.createElement('lm-icon') as LmIcon;
  buttonIcon.slot = 'icon-start';
  buttonIcon.name = 'plus';
  button.append(buttonIcon, document.createTextNode('Add account'));

  primitivesDemo.append(icon, spinner, button);
  if (primitivesStatus) {
    primitivesStatus.textContent = `${icon.name} · ${icon.size} · ${
      icon.label ? `label: ${icon.label}` : 'decorative'
    } · spinner ${spinner.size} · ${spinner.label} · button ${button.variant}`;
  }
}

for (const select of [
  primitivesIcon,
  primitivesIconSize,
  primitivesIconLabel,
  primitivesSpinnerSize,
  primitivesSpinnerLabel,
  primitivesButtonVariant,
]) {
  select?.addEventListener('lm-change', updatePrimitivesDemo);
}
updatePrimitivesDemo();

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

const reorderList = document.querySelector<HTMLElement>('#reorder-list');
const reorderStatus = document.querySelector<HTMLElement>('#reorder-status');

if (reorderList) {
  const listItems = (): HTMLElement[] => [
    ...reorderList.querySelectorAll<HTMLElement>('.reorder-item'),
  ];
  const layoutRect = (item: HTMLElement): DOMRect => {
    const parent = item.offsetParent as HTMLElement | null;
    const parentRect = parent?.getBoundingClientRect();
    const left = (parentRect?.left ?? 0) + item.offsetLeft;
    const top = (parentRect?.top ?? 0) + item.offsetTop;
    return new DOMRect(left, top, item.offsetWidth, item.offsetHeight);
  };
  const itemAtPoint = (x: number, y: number): HTMLElement | null => {
    let nearest: HTMLElement | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const item of listItems()) {
      const rect = layoutRect(item);
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return item;
      const dx = Math.max(rect.left - x, 0, x - rect.right);
      const dy = Math.max(rect.top - y, 0, y - rect.bottom);
      const distance = Math.hypot(dx, dy);
      if (distance < nearestDistance) {
        nearest = item;
        nearestDistance = distance;
      }
    }

    return nearest;
  };
  const updateStatus = (): void => {
    if (!reorderStatus) return;
    reorderStatus.textContent = listItems()
      .map((item) => item.textContent?.replace('⠿', '').trim())
      .join(', ');
  };

  const reorderController = new ReorderGesture(reorderList, {
    items: listItems,
    handle: (item) => item.querySelector('.reorder-handle'),
    axis: 'y',
    targetAtPoint: itemAtPoint,
    rectOf: layoutRect,
    animateDragged: true,
    onReorder: updateStatus,
  });

  reorderList.addEventListener('keydown', (event) => {
    if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
    const item = (event.target as Element | null)?.closest<HTMLElement>('.reorder-item');
    if (!item) return;

    const items = listItems();
    const index = items.indexOf(item);
    const target = items[index + (event.key === 'ArrowDown' ? 1 : -1)];
    if (!target) return;

    event.preventDefault();
    reorderController.move(item, target, event.key === 'ArrowDown');
    item.focus();
    updateStatus();
  });

  updateStatus();
}

const reorderCount = document.querySelector<LmSelect>('#reorder-count');
const reorderPreset = document.querySelector<LmSelect>('#reorder-preset');
const reorderConfigStatus = document.querySelector<HTMLElement>('#reorder-config-status');

function updateReorderDemo(): void {
  if (!reorderList) return;
  const names = ['Inbox', 'Today', 'Upcoming', 'Projects', 'Archive', 'Later', 'Someday', 'Done'];
  const count = Number(reorderCount?.value || 5);
  const ordered =
    reorderPreset?.value === 'reverse' ? names.slice(0, count).reverse() : names.slice(0, count);
  reorderList.replaceChildren();
  for (const name of ordered) {
    const item = document.createElement('li');
    item.className = 'reorder-item';
    item.tabIndex = 0;
    const handle = document.createElement('span');
    handle.className = 'reorder-handle';
    handle.setAttribute('aria-hidden', 'true');
    handle.textContent = '⠿';
    const label = document.createElement('span');
    label.textContent = name;
    item.append(handle, label);
    reorderList.append(item);
  }
  if (reorderConfigStatus) {
    reorderConfigStatus.textContent = `${count} items · ${reorderPreset?.value ?? 'default'} order`;
  }
  if (reorderStatus) reorderStatus.textContent = ordered.join(', ');
}

for (const select of [reorderCount, reorderPreset]) {
  select?.addEventListener('lm-change', updateReorderDemo);
}
updateReorderDemo();

function wireOpen(buttonId: string, targetId: string): void {
  const button = document.querySelector(buttonId);
  const target = document.querySelector<HTMLElement & { show(): void }>(targetId);
  button?.addEventListener('click', () => target?.show());
}

const demoWindow = document.querySelector<LmWindow>('#demo-window');
const demoConsole = document.querySelector<LmWindow>('#demo-console');
const demoTable = document.querySelector<LmTable>('#demo-table');
if (demoTable) {
  demoTable.columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'role', label: 'Role' },
    { key: 'status', label: 'Status', align: 'end' },
  ];
  demoTable.rows = [
    { name: 'Ada Lovelace', role: 'Engineer', status: 'Active' },
    { name: 'Grace Hopper', role: 'Admiral', status: 'Active' },
    { name: 'Alan Turing', role: 'Researcher', status: 'Away' },
  ];
}

interface DetachedHeadingNode {
  node: Element;
  slot: string | null;
  temporary?: boolean;
}

interface DetachedPanelInfo {
  panel: LmPanel;
  noHeader: boolean;
  panelMode: LmPanel['panelMode'];
  heading: DetachedHeadingNode[];
  wrapper: HTMLElement | null;
}

const detachedPanels = new WeakMap<LmWindow, DetachedPanelInfo>();

function releasePanelHeading(panel: LmPanel, returnTo?: Element | null): void {
  const zone =
    returnTo?.localName === 'lm-panel-zone'
      ? (returnTo as LmPanelZone)
      : panel.parentElement?.localName === 'lm-panel-zone'
        ? (panel.parentElement as LmPanelZone)
        : null;
  zone?.releasePanel(panel.name);
}

function adoptPanelHeading(
  windowElement: LmWindow,
  panel: LmPanel,
): { heading: DetachedHeadingNode[]; wrapper: HTMLElement | null } {
  const nodes = Array.from(panel.children).filter(
    (node): node is HTMLElement =>
      node instanceof HTMLElement &&
      (node.getAttribute('slot') === 'header' ||
        node.getAttribute('slot') === 'icon' ||
        node.getAttribute('slot') === 'actions'),
  );
  const records: DetachedHeadingNode[] = nodes.map((node) => ({
    node,
    slot: node.getAttribute('slot'),
  }));
  const headingNodes = nodes.filter((node) => node.getAttribute('slot') !== 'actions');

  if (panel.icon && !headingNodes.some((node) => node.getAttribute('slot') === 'icon')) {
    const icon = document.createElement('lm-icon') as LmIcon;
    icon.setAttribute('name', panel.icon);
    headingNodes.unshift(icon);
    records.push({ node: icon, slot: null, temporary: true });
  }

  let wrapper: HTMLElement | null = null;
  if (headingNodes.length > 0) {
    wrapper = document.createElement('span');
    wrapper.className = 'window-panel-heading';
    wrapper.setAttribute('slot', 'header');
    for (const node of headingNodes) {
      node.removeAttribute('slot');
      wrapper.append(node);
    }
    windowElement.append(wrapper);
  }

  for (const node of nodes) {
    if (node.getAttribute('slot') !== 'actions') continue;
    windowElement.append(node);
  }

  return { heading: records, wrapper };
}

function openDetachedWindow(
  panel: LmPanel,
  returnTo?: Element | null,
  clientX?: number,
  clientY?: number,
  group?: Element | null,
): void {
  const parent = panel.parentElement;
  const noHeader = panel.noHeader;
  const panelMode = panel.panelMode;
  const windowElement = document.createElement('lm-window') as LmWindow;
  windowElement.open = true;
  windowElement.heading = panel.heading || panel.name || 'Panel';
  windowElement.width = 360;
  windowElement.height = 260;
  if (clientX != null && clientY != null) {
    windowElement.x = clientX + 12;
    windowElement.y = clientY + 12;
  }

  releasePanelHeading(panel, returnTo);
  const { heading, wrapper } = adoptPanelHeading(windowElement, panel);
  panel.noHeader = true;
  panel.panelMode = 'window';
  panel.selected = true;
  windowElement.append(panel);
  document.body.append(windowElement);
  detachedPanels.set(windowElement, { panel, noHeader, panelMode, heading, wrapper });
  windowElement.addEventListener('lm-close', () => {
    restoreDetachedState(windowElement, [panel]);
    const destination = detachedDestination(returnTo, parent, group);
    if (destination) destination.append(panel);
    else panel.remove();
    windowElement.remove();
  });
}

/**
 * The source zone may have been removed by the ancestor while the panel lived
 * in a floating window. Restore into the first live zone of the group, or into
 * a fresh section when the group has none left.
 */
function detachedDestination(
  returnTo?: Element | null,
  parent?: Element | null,
  group?: Element | null,
): Element | null {
  for (const element of [returnTo, parent]) {
    if (element?.isConnected && element.localName === 'lm-panel-zone') return element;
  }
  if (!group?.isConnected) return null;
  const zone = group.querySelector('lm-panel-zone');
  if (zone) return zone;

  const created = document.createElement('lm-panel-zone') as LmPanelZone;
  created.name = `restored-${Date.now()}`;
  created.label = 'Restored';
  group.append(created);
  return created;
}

type ZoneTarget = Element & {
  select?(name: string): void;
  size?: number;
  relocatable?: boolean;
};
type DockSide = 'left' | 'right' | 'top' | 'bottom';
interface DockAction {
  zone: ZoneTarget;
  side: DockSide | null;
}

let previewWindow: LmWindow | null = null;
let previewAction: DockAction | null = null;
let dockTimer: ReturnType<typeof setTimeout> | null = null;
let armedWindow: LmWindow | null = null;
let armedAction: DockAction | null = null;
const DOCK_QUIET_MS = 50;

function clearDockTimer(): void {
  if (dockTimer) clearTimeout(dockTimer);
  dockTimer = null;
  armedWindow = null;
  armedAction = null;
}

function windowPanels(windowElement: LmWindow): LmPanel[] {
  return [...windowElement.querySelectorAll<LmPanel>('lm-panel')];
}

function zoneAtPoint(x: number, y: number, windowElement: LmWindow): ZoneTarget | null {
  for (const zone of document.querySelectorAll<ZoneTarget>('lm-panel-zone')) {
    if (windowElement.contains(zone)) continue;
    const rect = zone.getBoundingClientRect();
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return zone;
  }
  return null;
}

function actionAt(windowElement: LmWindow, clientX?: number, clientY?: number): DockAction | null {
  const rect = windowElement.getBoundingClientRect();
  const x = clientX ?? rect.left + windowElement.width / 2;
  const y = clientY ?? rect.top + Math.min(24, windowElement.height / 2);
  const zone = zoneAtPoint(x, y, windowElement);
  if (!zone) return null;

  const zoneRect = zone.getBoundingClientRect();
  if (zoneRect.width <= 0 || zoneRect.height <= 0) return { zone, side: null };
  const distances = [
    { side: 'left' as const, value: (x - zoneRect.left) / zoneRect.width },
    { side: 'right' as const, value: (zoneRect.right - x) / zoneRect.width },
    { side: 'top' as const, value: (y - zoneRect.top) / zoneRect.height },
    { side: 'bottom' as const, value: (zoneRect.bottom - y) / zoneRect.height },
  ].sort((a, b) => a.value - b.value);
  const nearest = distances[0];
  return { zone, side: nearest && nearest.value <= 0.25 ? nearest.side : null };
}

function clearDockPreview(): void {
  if (previewAction) {
    previewAction.zone.removeAttribute('data-drop-target');
    previewAction.zone.removeAttribute('data-drop-split');
  }
  previewWindow = null;
  previewAction = null;
}

function showDockPreview(windowElement: LmWindow, action: DockAction | null): void {
  if (
    previewWindow === windowElement &&
    previewAction?.zone === action?.zone &&
    previewAction?.side === action?.side
  ) {
    return;
  }
  clearDockPreview();
  previewWindow = windowElement;
  previewAction = action;
  if (!action) return;
  if (action.side) action.zone.setAttribute('data-drop-split', action.side);
  else action.zone.setAttribute('data-drop-target', '');
}

function restoreDetachedState(windowElement: LmWindow, panels: LmPanel[]): void {
  const info = detachedPanels.get(windowElement);
  if (!info || !panels.includes(info.panel)) return;

  for (const { node, slot, temporary } of info.heading) {
    if (temporary) {
      node.remove();
      continue;
    }
    if (slot) node.setAttribute('slot', slot);
    else node.removeAttribute('slot');
    info.panel.append(node);
  }
  info.wrapper?.remove();
  info.panel.noHeader = info.noHeader;
  info.panel.panelMode = info.panelMode;
  detachedPanels.delete(windowElement);
}

function splitZoneForPanels(
  zone: ZoneTarget,
  side: DockSide,
  panels: LmPanel[],
  windowElement: LmWindow,
): void {
  const parent = zone.parentElement;
  if (!parent) return;
  const group = document.createElement('lm-panel-group') as LmPanelGroup;
  const newZone = document.createElement('lm-panel-zone') as LmPanelZone;
  const originalSize = zone.size ?? Number.NaN;
  const horizontal = side === 'left' || side === 'right';

  group.orientation = horizontal ? 'horizontal' : 'vertical';
  group.autoCreated = true;
  group.size = Number.isFinite(originalSize) ? originalSize : 50;
  newZone.name = `floating-${Date.now()}`;
  newZone.label = panels[0]?.heading || 'Floating';
  newZone.autoCreated = true;
  newZone.size = 50;
  newZone.relocatable = zone.relocatable ?? false;
  zone.size = 50;

  zone.replaceWith(group);
  group.append(zone);
  if (side === 'left' || side === 'top') group.insertBefore(newZone, zone);
  else group.append(newZone);

  restoreDetachedState(windowElement, panels);
  for (const panel of panels) newZone.append(panel);
  newZone.select(panels[0]!.name);
  windowElement.remove();
}

function commitWindowDock(windowElement: LmWindow, action: DockAction | null): void {
  const panels = windowPanels(windowElement);
  if (!action || panels.length === 0) return;
  if (action.side) {
    splitZoneForPanels(action.zone, action.side, panels, windowElement);
    return;
  }

  restoreDetachedState(windowElement, panels);
  for (const panel of panels) action.zone.append(panel);
  action.zone.select?.(panels[0]!.name);
  windowElement.remove();
}

document.addEventListener('lm-drag', (event) => {
  if (!(event.target instanceof HTMLElement) || event.target.localName !== 'lm-window') return;
  const windowElement = event.target as LmWindow;
  clearDockTimer();
  clearDockPreview();
  if (windowPanels(windowElement).length === 0) {
    return;
  }
  const detail = (event as CustomEvent<{ clientX: number; clientY: number }>).detail;
  const action = actionAt(windowElement, detail?.clientX, detail?.clientY);
  if (!action) {
    return;
  }

  // Automatic docking waits for the window to stay still. Dragging to
  // reposition must not arm a drop.
  dockTimer = setTimeout(() => {
    if (!windowElement.isConnected) return;
    armedWindow = windowElement;
    armedAction = action;
    showDockPreview(windowElement, action);
  }, DOCK_QUIET_MS);
});

document.addEventListener('lm-move', (event) => {
  if (!(event.target instanceof HTMLElement) || event.target.localName !== 'lm-window') return;
  const windowElement = event.target as LmWindow;
  const action = armedWindow === windowElement ? armedAction : null;
  clearDockTimer();
  clearDockPreview();
  commitWindowDock(windowElement, action);
});

document.addEventListener('lm-panel-detach', (event) => {
  const detail = (
    event as CustomEvent<{
      name?: string;
      from?: string;
      panel?: LmPanel;
      clientX?: number;
      clientY?: number;
    }>
  ).detail;
  const panel =
    detail?.panel ??
    (event
      .composedPath()
      .find(
        (node): node is LmPanel => node instanceof HTMLElement && node.localName === 'lm-panel',
      ) as LmPanel | undefined);
  if (!panel) return;

  const group = event.target instanceof Element ? event.target.closest('lm-panel-group') : null;
  const sourceZone =
    group && detail?.from
      ? [...group.querySelectorAll('lm-panel-zone')].find(
          (zone) => zone.getAttribute('name') === detail.from,
        )
      : panel.parentElement?.localName === 'lm-panel-zone'
        ? panel.parentElement
        : null;
  openDetachedWindow(panel, sourceZone, detail?.clientX, detail?.clientY, group);
});

// Authored zones are user markup, so the library never removes them. The app
// owns the layout: drop a zone as soon as it has no panels left.
document.querySelector('#hybrid-group')?.addEventListener('lm-zone-panels-change', (event) => {
  const detail = (event as CustomEvent<{ count?: number }>).detail;
  if (detail?.count !== 0 || !(event.target instanceof Element)) return;
  event.target.remove();
});

document.querySelector('#open-window')?.addEventListener('click', () => {
  if (demoWindow) demoWindow.open = true;
});
document.querySelector('#open-console-window')?.addEventListener('click', () => {
  if (demoConsole) demoConsole.open = true;
});

function openPanelWindowDemo(): void {
  const windowElement = document.createElement('lm-window') as LmWindow;
  windowElement.open = true;
  windowElement.heading = 'Detached panel';
  windowElement.width = 320;
  windowElement.height = 220;
  const panel = document.createElement('lm-panel') as LmPanel;
  panel.name = `floating-${Date.now()}`;
  panel.heading = 'Detached panel';
  panel.innerHTML = '<p>Drag this window over a panel zone to dock it.</p>';
  windowElement.append(panel);
  document.body.append(windowElement);
}

document.querySelector('#open-panel-window')?.addEventListener('click', openPanelWindowDemo);

let tabsWindowCount = 0;

function openTabsWindowDemo(): void {
  const id = ++tabsWindowCount;
  const windowElement = document.createElement('lm-window') as LmWindow;
  windowElement.classList.add('tabbed-window');
  windowElement.open = true;
  windowElement.heading = 'Tabbed window';
  windowElement.width = 420;
  windowElement.height = 300;

  const group = document.createElement('lm-panel-group') as LmPanelGroup;
  group.relocatable = true;
  const zone = document.createElement('lm-panel-zone') as LmPanelZone;
  zone.name = `window-zone-${id}`;
  zone.label = 'Window tabs';

  for (const [index, title] of ['Overview', 'Details', 'Activity'].entries()) {
    const panel = document.createElement('lm-panel') as LmPanel;
    panel.name = `window-${id}-panel-${index}`;
    panel.heading = title;
    panel.closable = true;
    panel.innerHTML = `<p>${title} panel inside a floating window.</p>`;
    zone.append(panel);
  }

  group.append(zone);
  windowElement.append(group);
  document.body.append(windowElement);
}

document.querySelector('#open-tabs-window')?.addEventListener('click', openTabsWindowDemo);

function wireClose(buttonId: string, targetId: string): void {
  const button = document.querySelector(buttonId);
  const target = document.querySelector<HTMLElement & { hide(): void }>(targetId);
  button?.addEventListener('click', () => target?.hide());
}

wireOpen('#open-dialog', '#demo-dialog');
wireOpen('#open-task', '#task-dialog');
wireOpen('#open-fullscreen', '#fullscreen-dialog');
wireOpen('#open-drawer', '#demo-drawer');
wireOpen('#open-drawer-top', '#top-drawer');
wireOpen('#open-bottom-sheet', '#bottom-sheet');

wireClose('#cancel-dialog', '#demo-dialog');
wireClose('#confirm-dialog', '#demo-dialog');
wireClose('#cancel-task', '#task-dialog');
wireClose('#save-task', '#task-dialog');
wireClose('#close-fullscreen', '#fullscreen-dialog');
wireClose('#cancel-drawer', '#demo-drawer');
wireClose('#apply-drawer', '#demo-drawer');
wireClose('#close-top-drawer', '#top-drawer');

const toasts = document.querySelector<LmToast>('#toasts');

document.querySelector('#toast-success')?.addEventListener('click', () => {
  toasts?.show({ message: 'Changes saved.', tone: 'success' });
});
document.querySelector('#toast-danger')?.addEventListener('click', () => {
  toasts?.show({ message: 'Connection lost.', tone: 'danger', duration: 0 });
});
document.querySelector('#toast-action')?.addEventListener('click', () => {
  toasts?.show({
    message: 'Conversation archived.',
    action: { label: 'Undo', onSelect: () => toasts.show({ message: 'Restored.' }) },
  });
});
document.querySelector('#toast-rich')?.addEventListener('click', () => {
  const strong = document.createElement('strong');
  strong.textContent = 'Deploy finished';
  const link = document.createElement('a');
  link.href = '#toast-rich';
  link.textContent = 'View logs';
  toasts?.show({ tone: 'success', content: [strong, ' · ', link], duration: 0 });
});

initShell(app);
