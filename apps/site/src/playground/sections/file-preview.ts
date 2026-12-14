// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/file-picker';
import '@lumbre-ui/components/file-preview';
import '@lumbre-ui/components/select';
import type { FilePreviewRenderer, LmFilePreview, LmSelect } from '@lumbre-ui/components';

const markup = `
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

`;

export function render(): string {
  return markup;
}

export function setup(): void {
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
}
