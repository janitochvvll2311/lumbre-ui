// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/vector-editor';
import '@lumbre-ui/components/select';
import type { LmSelect, LmVectorEditor } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="vector-editor">
      <h2>Vector editor</h2>
      <p class="muted">
        Lienzo vectorial con selección, arrastre, resize, rotación, snapping e historial. El panel
        de objetos y las flechas del teclado ofrecen una alternativa accesible al puntero.
      </p>
      <lm-vector-editor
        id="vector-demo"
        label="Demo shapes"
        snap="8"
        angle-snap="15"
        style="max-inline-size: 48rem"
      ></lm-vector-editor>
      <p id="vector-status" class="muted"></p>
    </section>

    <section class="section" data-page="vector-editor">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="vector-snap" label="Snap" value="8">
          <option value="0">Off</option>
          <option value="8">8 px</option>
          <option value="16">16 px</option>
        </lm-select>
        <lm-select id="vector-readonly" label="Readonly" value="no">
          <option value="no">Editable</option>
          <option value="yes">Readonly</option>
        </lm-select>
        <lm-select id="vector-grid" label="Grid" value="yes">
          <option value="yes">Grid on</option>
          <option value="no">Grid off</option>
        </lm-select>
      </div>
      <p id="vector-demo-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const editor = document.querySelector<LmVectorEditor>('#vector-demo');
  const snap = document.querySelector<LmSelect>('#vector-snap');
  const readonly = document.querySelector<LmSelect>('#vector-readonly');
  const grid = document.querySelector<LmSelect>('#vector-grid');
  const status = document.querySelector<HTMLElement>('#vector-status');
  const demoStatus = document.querySelector<HTMLElement>('#vector-demo-status');
  if (!editor) return;

  editor.value = {
    width: 360,
    height: 220,
    objects: [
      { id: 'card', type: 'rect', x: 32, y: 40, width: 136, height: 88 },
      { id: 'badge', type: 'ellipse', x: 208, y: 56, width: 88, height: 56 },
      {
        id: 'slash',
        type: 'path',
        x: 112,
        y: 140,
        width: 80,
        height: 48,
        path: 'M0 48L80 0',
        stroke: '#16181d',
        strokeWidth: 3,
      },
    ],
  };
  editor.addEventListener('lm-selection-change', (event) => {
    const detail = (event as CustomEvent<{ id: string | null }>).detail;
    if (status) status.textContent = detail.id ? `selected · ${detail.id}` : 'no selection';
  });
  editor.addEventListener('lm-save', () => {
    editor.dirty = false;
    if (status) status.textContent = `saved · ${editor.value.objects.length} objects`;
  });

  function updateDemo(): void {
    if (!editor) return;
    editor.snap = Number(snap?.value ?? 8);
    editor.readonly = readonly?.value === 'yes';
    editor.grid = grid?.value !== 'no';
    if (demoStatus) {
      demoStatus.textContent = `snap ${editor.snap || 'off'} · ${editor.readonly ? 'readonly' : 'editable'} · grid ${editor.grid ? 'on' : 'off'}`;
    }
  }
  for (const select of [snap, readonly, grid]) {
    select?.addEventListener('lm-change', updateDemo);
  }
  updateDemo();
  if (status) status.textContent = 'ready';
}
