// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/bitmap-editor';
import '@lumbre-ui/components/select';
import type { LmBitmapEditor, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="bitmap-editor">
      <h2>Bitmap editor</h2>
      <p class="muted">
        Edición raster real sobre canvas: pincel, goma, efectos de píxel, historial y apertura o
        guardado de imágenes.
      </p>
      <lm-bitmap-editor
        id="bitmap-demo"
        alt="Demo bitmap"
        style="max-inline-size: 48rem"
      ></lm-bitmap-editor>
      <p id="bitmap-status" class="muted"></p>
    </section>

    <section class="section" data-page="bitmap-editor">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="bitmap-source" label="Source" value="sample">
          <option value="sample">Transparent SVG</option>
          <option value="empty">Empty</option>
          <option value="unsafe">Unsafe source</option>
        </lm-select>
        <lm-select id="bitmap-readonly" label="Readonly" value="no">
          <option value="no">Editable</option>
          <option value="yes">Readonly</option>
        </lm-select>
      </div>
      <p id="bitmap-demo-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const editor = document.querySelector<LmBitmapEditor>('#bitmap-demo');
  const source = document.querySelector<LmSelect>('#bitmap-source');
  const readonly = document.querySelector<LmSelect>('#bitmap-readonly');
  const status = document.querySelector<HTMLElement>('#bitmap-status');
  const demoStatus = document.querySelector<HTMLElement>('#bitmap-demo-status');
  if (!editor) return;

  function updateSource(): void {
    if (!editor) return;
    const mode = source?.value ?? 'sample';
    editor.src =
      mode === 'sample' ? '/media/demo.svg' : mode === 'unsafe' ? 'javascript:alert(1)' : '';
    if (demoStatus)
      demoStatus.textContent = `${mode} · ${editor.readonly ? 'readonly' : 'editable'}`;
  }
  editor.addEventListener('lm-load', (event) => {
    const detail = (event as CustomEvent<{ width: number; height: number }>).detail;
    if (status) status.textContent = `loaded · ${detail.width} × ${detail.height}px`;
  });
  editor.addEventListener('lm-change', () => {
    if (status) status.textContent = `edited · brush ${editor.brushSize}px · ${editor.tool}`;
  });
  editor.addEventListener('lm-save', (event) => {
    event.preventDefault();
    const detail = (event as CustomEvent<{ width: number; height: number }>).detail;
    if (status) status.textContent = `saved PNG · ${detail.width} × ${detail.height}px`;
  });
  source?.addEventListener('lm-change', updateSource);
  readonly?.addEventListener('lm-change', () => {
    if (!editor) return;
    editor.readonly = readonly.value === 'yes';
    if (demoStatus)
      demoStatus.textContent = `${source?.value ?? 'sample'} · ${editor.readonly ? 'readonly' : 'editable'}`;
  });
  updateSource();
  if (status) status.textContent = 'ready';
}
