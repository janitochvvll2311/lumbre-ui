// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/svg-editor';
import '@lumbre-ui/components/select';
import type { LmSelect, LmSvgEditor } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="svg-editor">
      <h2>SVG editor</h2>
      <p class="muted">
        Edición de fuente SVG con preview en vivo. La vista previa se sanea con allowlist y se
        renderiza como imagen, nunca como HTML crudo.
      </p>
      <lm-svg-editor id="svg-demo" label="SVG preview" style="max-inline-size: 48rem">
        <span slot="header">Demo.svg</span>
      </lm-svg-editor>
      <p id="svg-status" class="muted"></p>
    </section>

    <section class="section" data-page="svg-editor">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="svg-sample" label="Sample" value="icon">
          <option value="icon">Icon</option>
          <option value="chart">Mini chart</option>
          <option value="unsafe">Unsafe content</option>
        </lm-select>
        <lm-select id="svg-readonly" label="Readonly" value="no">
          <option value="no">Editable</option>
          <option value="yes">Readonly</option>
        </lm-select>
      </div>
      <p id="svg-demo-status" class="muted"></p>
    </section>

`;

const SAMPLES: Record<string, string> = {
  icon: '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect x="6" y="6" width="36" height="36" rx="10" fill="#4666e0" /><path d="M15 30l7-11 5 7 4-5 5 9z" fill="#fff" /></svg>',
  chart:
    '<svg viewBox="0 0 160 80" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="80" fill="#f6f7f9" /><rect x="18" y="34" width="18" height="34" fill="#4666e0" /><rect x="48" y="18" width="18" height="50" fill="#4666e0" /><rect x="78" y="26" width="18" height="42" fill="#4666e0" /><rect x="108" y="8" width="18" height="60" fill="#4666e0" /></svg>',
  unsafe:
    '<svg viewBox="0 0 120 60" onload="alert(1)"><script>alert(1)</script><rect width="120" height="60" fill="#fef3c7" /><text x="12" y="34" font-size="14" fill="#92400e">Script stripped</text></svg>',
};

export function render(): string {
  return markup;
}

export function setup(): void {
  const editor = document.querySelector<LmSvgEditor>('#svg-demo');
  const sample = document.querySelector<LmSelect>('#svg-sample');
  const readonly = document.querySelector<LmSelect>('#svg-readonly');
  const status = document.querySelector<HTMLElement>('#svg-status');
  const demoStatus = document.querySelector<HTMLElement>('#svg-demo-status');
  if (!editor) return;

  function applySample(): void {
    if (!editor) return;
    editor.value = SAMPLES[sample?.value ?? 'icon'] ?? SAMPLES.icon!;
    editor.dirty = false;
  }
  applySample();
  editor.addEventListener('lm-input', () => {
    if (status) status.textContent = `editing · ${editor.value.length} chars`;
  });
  editor.addEventListener('lm-save', () => {
    editor.dirty = false;
    if (status) status.textContent = `saved · ${editor.value.length} chars`;
  });
  sample?.addEventListener('lm-change', applySample);
  readonly?.addEventListener('lm-change', () => {
    editor.readonly = readonly.value === 'yes';
    if (demoStatus) demoStatus.textContent = editor.readonly ? 'readonly' : 'editable';
  });
  if (demoStatus) demoStatus.textContent = 'editable';
  if (status) status.textContent = 'ready';
}
