// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/file-icon';
import '@lumbre-ui/components/select';
import type { LmFileIcon, LmSelect } from '@lumbre-ui/components';

const markup = `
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

`;

export function render(): string {
  return markup;
}

export function setup(): void {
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
}
