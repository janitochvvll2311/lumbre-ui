// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/code-editor';
import '@lumbre-ui/components/editor';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/code';
import { createSyntaxDiagnostics } from '@lumbre-ui/components/code-editor/diagnostics';
import { withDocumentSymbols } from '@lumbre-ui/components/code-editor/symbols';
import { registerCodeHighlighter } from '@lumbre-ui/components/code';
import { allHighlighters } from '@lumbre-ui/components/code/highlighters/all';
import { CODE_SAMPLES } from './samples.js';
import type {
  CodeCompletionItem,
  LmButton,
  LmCodeEditor,
  LmEditor,
  LmSelect,
} from '@lumbre-ui/components';

const markup = `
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

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  for (const highlighter of allHighlighters) registerCodeHighlighter(highlighter);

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
}
