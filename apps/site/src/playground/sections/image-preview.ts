// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/image-preview';
import '@lumbre-ui/components/select';
import type { LmImagePreview, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="image-preview">
      <h2>Image preview</h2>
      <p class="muted">
        Vista previa con cuadrícula de transparencia y metadatos de nombre, dimensiones, formato y
        tamaño. La fuente se valida antes de llegar a <code>img</code>.
      </p>
      <div style="max-inline-size: 28rem">
        <lm-image-preview id="image-preview-demo" name="demo.svg" alt="Demo image"></lm-image-preview>
      </div>
      <p id="image-preview-status" class="muted"></p>
    </section>

    <section class="section" data-page="image-preview">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="image-preview-state" label="Source" value="sample">
          <option value="sample">Transparent SVG</option>
          <option value="empty">Empty</option>
          <option value="unsafe">Unsafe source</option>
        </lm-select>
        <lm-select id="image-preview-checker" label="Checkerboard" value="yes">
          <option value="yes">On</option>
          <option value="no">Off</option>
        </lm-select>
      </div>
      <p id="image-preview-demo-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const preview = document.querySelector<LmImagePreview>('#image-preview-demo');
  const state = document.querySelector<LmSelect>('#image-preview-state');
  const checker = document.querySelector<LmSelect>('#image-preview-checker');
  const status = document.querySelector<HTMLElement>('#image-preview-status');
  const demoStatus = document.querySelector<HTMLElement>('#image-preview-demo-status');
  if (!preview) return;

  function update(): void {
    if (!preview) return;
    const mode = state?.value ?? 'sample';
    preview.checkerboard = checker?.value !== 'no';
    preview.name = mode === 'sample' ? 'demo.svg' : '';
    preview.src =
      mode === 'sample' ? '/media/demo.svg' : mode === 'unsafe' ? 'javascript:alert(1)' : '';
    if (demoStatus)
      demoStatus.textContent = `${mode} · checkerboard ${preview.checkerboard ? 'on' : 'off'}`;
    if (status) status.textContent = 'ready';
  }
  state?.addEventListener('lm-change', update);
  checker?.addEventListener('lm-change', update);
  update();
}
