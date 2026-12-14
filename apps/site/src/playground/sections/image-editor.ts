// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/image-editor';
import '@lumbre-ui/components/select';
import type { LmImageEditor, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="image-editor">
      <h2>Image editor</h2>
      <p class="muted">
        Editor de imagen sobre el shell común: rotación, flips, zoom, recorte y ajustes. El host
        aporta la fuente y guarda el documento con <code>lm-save</code>.
      </p>
      <lm-image-editor
        id="image-demo"
        label="Demo image"
        style="max-inline-size: 48rem"
      ></lm-image-editor>
      <p id="image-status" class="muted"></p>
    </section>

    <section class="section" data-page="image-editor">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="image-state" label="Source" value="sample">
          <option value="sample">Sample image</option>
          <option value="empty">Empty</option>
          <option value="unsafe">Unsafe source</option>
          <option value="missing">Missing image</option>
        </lm-select>
        <lm-select id="image-readonly" label="Readonly" value="no">
          <option value="no">Editable</option>
          <option value="yes">Readonly</option>
        </lm-select>
      </div>
      <p id="image-demo-status" class="muted"></p>
    </section>

`;

const SOURCES: Record<string, { src: string; alt?: string }> = {
  sample: { src: '/media/demo.svg', alt: 'Demo gradient image' },
  empty: { src: '' },
  unsafe: { src: 'javascript:alert(1)' },
  missing: { src: '/media/missing.png', alt: 'Missing image' },
};

export function render(): string {
  return markup;
}

export function setup(): void {
  const editor = document.querySelector<LmImageEditor>('#image-demo');
  const state = document.querySelector<LmSelect>('#image-state');
  const readonly = document.querySelector<LmSelect>('#image-readonly');
  const status = document.querySelector<HTMLElement>('#image-status');
  const demoStatus = document.querySelector<HTMLElement>('#image-demo-status');
  if (!editor) return;

  function applySource(): void {
    if (!editor) return;
    const source = SOURCES[state?.value ?? 'sample'] ?? SOURCES.sample!;
    editor.value = { ...source };
    editor.dirty = false;
    if (status) status.textContent = editor.value.src ? 'ready' : 'empty source';
  }
  applySource();
  editor.addEventListener('lm-input', () => {
    if (status) {
      status.textContent = `editing · ${editor.value.rotation ?? 0}° · zoom ${(editor.value.zoom ?? 1).toFixed(1)}×`;
    }
  });
  editor.addEventListener('lm-save', () => {
    editor.dirty = false;
    if (status) status.textContent = 'saved';
  });
  state?.addEventListener('lm-change', applySource);
  readonly?.addEventListener('lm-change', () => {
    if (!editor) return;
    editor.readonly = readonly.value === 'yes';
    if (demoStatus) demoStatus.textContent = editor.readonly ? 'readonly' : 'editable';
  });
  if (demoStatus) demoStatus.textContent = 'editable';
  if (status) status.textContent = 'ready';
}
