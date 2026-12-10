import { afterEach, describe, expect, it } from 'vitest';
import { resolveFileIconCategory, resolveFileIconExtension, type LmFileIcon } from './file-icon.js';
import './file-icon.js';

function file(name: string, type = ''): File {
  return new File(['content'], name, { type });
}

function createIcon(options: Partial<LmFileIcon> = {}): LmFileIcon {
  const icon = document.createElement('lm-file-icon') as LmFileIcon;
  Object.assign(icon, options);
  document.body.append(icon);
  return icon;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('resolveFileIconCategory', () => {
  it.each([
    ['photo.png', 'image/png', 'image'],
    ['song.mp3', 'audio/mpeg', 'audio'],
    ['clip.mp4', 'video/mp4', 'video'],
    ['notes.txt', 'text/plain', 'text'],
    ['app.ts', 'text/plain', 'code'],
    ['data.csv', 'text/plain', 'spreadsheet'],
    ['data.csv', 'text/csv', 'spreadsheet'],
    ['config.json', 'text/plain', 'data'],
    ['package.json', 'application/json', 'data'],
    ['feed.xml', 'application/xml', 'data'],
    ['page.html', 'text/html', 'web'],
    ['styles.scss', 'text/x-scss', 'web'],
    ['deploy.sh', 'application/x-sh', 'shell'],
    ['query.sql', 'text/x-sql', 'database'],
    ['warehouse.duckdb', 'application/x-duckdb', 'database'],
    ['module.wasm', 'application/wasm', 'binary'],
    ['report.pdf', 'application/pdf', 'pdf'],
    ['bundle.zip', 'application/zip', 'archive'],
    ['font.woff2', 'font/woff2', 'font'],
    ['book.epub', 'application/epub+zip', 'ebook'],
    ['model.stl', 'model/stl', 'cad'],
    ['setup.exe', 'application/x-msdownload', 'executable'],
    ['cert.pem', 'application/x-pem-file', 'certificate'],
    ['unknown.zzz', 'application/octet-stream', 'file'],
  ])('resolves %s (%s) as %s', (name, type, category) => {
    expect(resolveFileIconCategory({ file: file(name, type) })).toBe(category);
  });

  it('matches exact subtypes before the family pattern', () => {
    expect(resolveFileIconCategory({ file: file('data.csv', 'text/csv') })).toBe('spreadsheet');
    expect(resolveFileIconCategory({ file: file('page.html', 'text/html') })).toBe('web');
    expect(resolveFileIconCategory({ file: file('notes.txt', 'text/plain') })).toBe('text');
  });

  it('uses extension qualifiers to refine a generic MIME type', () => {
    expect(resolveFileIconCategory({ file: file('data.csv', 'text/plain') })).toBe('spreadsheet');
    expect(resolveFileIconCategory({ file: file('data.tsv', 'text/plain') })).toBe('spreadsheet');
    expect(resolveFileIconCategory({ file: file('config.json', 'text/plain') })).toBe('data');
    expect(resolveFileIconCategory({ file: file('index.html', 'text/plain') })).toBe('web');
    expect(resolveFileIconCategory({ file: file('styles.css', 'text/plain') })).toBe('web');
    expect(resolveFileIconCategory({ file: file('deploy.sh', 'text/plain') })).toBe('shell');
  });

  it('supports dotted MIME subtypes without confusing them with extensions', () => {
    expect(resolveFileIconCategory({ file: file('bundle.rar', 'application/vnd.rar') })).toBe(
      'archive',
    );
    expect(
      resolveFileIconCategory({
        file: file(
          'report.docx',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ),
      }),
    ).toBe('document');
  });

  it('supports family shorthand', () => {
    expect(resolveFileIconCategory({ file: file('icon.woff2', 'font/woff2') })).toBe('font');
  });

  it('represents directories and links without a MIME type', () => {
    expect(resolveFileIconCategory({ kind: 'directory', name: 'src' })).toBe('folder');
    expect(resolveFileIconCategory({ kind: 'link', name: 'latest' })).toBe('link');
  });

  it('prefers the MIME type over the extension', () => {
    expect(resolveFileIconCategory({ file: file('photo.txt', 'image/png') })).toBe('image');
  });

  it('resolves from the most specific pattern to the most generic one', () => {
    expect(resolveFileIconCategory({ file: file('data.csv', 'text/plain') })).toBe('spreadsheet');
    expect(resolveFileIconCategory({ file: file('notes.txt', 'text/plain') })).toBe('text');
    expect(resolveFileIconCategory({ file: file('report.pdf', 'application/pdf') })).toBe('pdf');
    expect(resolveFileIconCategory({ file: file('photo.png', 'image/png') })).toBe('image');
    expect(resolveFileIconCategory({ file: file('file.bin', 'application/octet-stream') })).toBe(
      'file',
    );
  });

  it('does not select a category from the extension alone', () => {
    expect(resolveFileIconCategory({ name: 'data.csv' })).toBe('file');
    expect(resolveFileIconCategory({ file: file('photo.png', '') })).toBe('file');
    expect(resolveFileIconCategory({ file: file('report.pdf', 'application/octet-stream') })).toBe(
      'file',
    );
    expect(resolveFileIconCategory({ name: 'Dockerfile' })).toBe('file');
  });

  it('falls back to the generic icon for unknown or missing MIME types', () => {
    expect(resolveFileIconCategory({ file: file('file.zzz', 'application/octet-stream') })).toBe(
      'file',
    );
    expect(resolveFileIconCategory({ name: 'file' })).toBe('file');
  });

  it('accepts explicit MIME and extension overrides', () => {
    expect(resolveFileIconCategory({ name: 'file', mimeType: 'application/pdf' })).toBe('pdf');
    expect(
      resolveFileIconCategory({ name: 'data.csv', mimeType: 'text/plain', extension: 'csv' }),
    ).toBe('spreadsheet');
    expect(
      resolveFileIconCategory({
        name: 'data.unknown',
        mimeType: 'text/csv',
        extension: 'csv',
      }),
    ).toBe('spreadsheet');
  });
});

describe('resolveFileIconExtension', () => {
  it('derives, normalizes and overrides the extension', () => {
    expect(resolveFileIconExtension({ name: 'report.final.PDF' })).toBe('pdf');
    expect(resolveFileIconExtension({ name: 'archive.tar.gz' })).toBe('gz');
    expect(resolveFileIconExtension({ name: 'README' })).toBe('');
    expect(resolveFileIconExtension({ name: 'report.pdf', extension: '.docx' })).toBe('docx');
    expect(resolveFileIconExtension({ name: 'file', extension: 'x'.repeat(9) })).toBe('');
  });
});

describe('lm-file-icon', () => {
  it('renders an icon and the uppercase extension badge', async () => {
    const icon = createIcon({ file: file('report.final.pdf', 'application/pdf') });
    await icon.updateComplete;

    expect(icon.shadowRoot?.querySelector('[part~="icon"] svg')).not.toBeNull();
    expect(icon.shadowRoot?.querySelector('[part~="extension"]')?.textContent).toBe('PDF');
    expect(icon.shadowRoot?.querySelector('[part~="base"]')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('uses the explicit name, MIME type and extension over the file', async () => {
    const icon = createIcon({
      file: file('photo.png', 'image/png'),
      name: 'dataset.xlsx',
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      extension: 'xls',
    });
    await icon.updateComplete;

    expect(icon.category).toBe('spreadsheet');
    expect(icon.shadowRoot?.querySelector('[part~="extension"]')?.textContent).toBe('XLS');
  });

  it('works without a file when the MIME type is provided', async () => {
    const icon = createIcon({ name: 'notes.md', mimeType: 'text/markdown' });
    await icon.updateComplete;

    expect(icon.category).toBe('text');
    expect(icon.shadowRoot?.querySelector('[part~="extension"]')?.textContent).toBe('MD');
  });

  it('falls back to the generic icon without a MIME type', async () => {
    const icon = createIcon({ name: 'notes.md' });
    await icon.updateComplete;

    expect(icon.category).toBe('file');
    expect(icon.shadowRoot?.querySelector('[part~="extension"]')?.textContent).toBe('MD');
  });

  it('exposes an accessible name when label is set', async () => {
    const icon = createIcon({ name: 'photo.png', mimeType: 'image/png', label: 'Photo' });
    await icon.updateComplete;

    const base = icon.shadowRoot?.querySelector('[part~="base"]');
    expect(base?.getAttribute('role')).toBe('img');
    expect(base?.getAttribute('aria-label')).toBe('Photo');
    expect(base?.hasAttribute('aria-hidden')).toBe(false);
  });

  it('reflects the size and hides the badge when there is no extension', async () => {
    const icon = createIcon({ name: 'Dockerfile', size: 'lg' });
    await icon.updateComplete;

    expect(icon.getAttribute('size')).toBe('lg');
    expect(icon.shadowRoot?.querySelector('[part~="extension"]')).toBeNull();
  });

  it('keeps the first five extension letters before the ellipsis', async () => {
    const icon = createIcon({
      file: file('app.sqlite3', 'application/x-sqlite3'),
    });
    await icon.updateComplete;

    expect(icon.shadowRoot?.querySelector('[part~="extension"]')?.textContent).toBe('SQLIT…');
  });

  it('renders directories and links from kind', async () => {
    const icon = createIcon({ kind: 'directory', name: 'src' });
    await icon.updateComplete;
    expect(icon.category).toBe('folder');

    icon.kind = 'link';
    icon.name = 'latest';
    await icon.updateComplete;
    expect(icon.category).toBe('link');
  });

  it('renders a distinct glyph for different categories', async () => {
    const samples: Partial<LmFileIcon>[] = [
      { file: file('photo.png', 'image/png') },
      { file: file('track.mp3', 'audio/mpeg') },
      { file: file('clip.mp4', 'video/mp4') },
      { file: file('page.html', 'text/html') },
      { file: file('bundle.zip', 'application/zip') },
      { file: file('module.wasm', 'application/wasm') },
      { kind: 'directory', name: 'src' },
      { kind: 'link', name: 'latest' },
    ];
    const glyphs = new Set<string | undefined>();

    for (const sample of samples) {
      const icon = createIcon(sample);
      await icon.updateComplete;
      glyphs.add(icon.shadowRoot?.querySelector('[part~="icon"]')?.innerHTML);
    }

    expect(glyphs.size).toBe(samples.length);
  });

  it('applies independent icon and extension colors', async () => {
    const icon = createIcon({
      file: file('report.pdf', 'application/pdf'),
      color: '#dc2626',
      extensionColor: '#4666e0',
    });
    await icon.updateComplete;

    const base = icon.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
    const badge = icon.shadowRoot?.querySelector<HTMLElement>('[part~="extension"]');
    expect(base?.style.getPropertyValue('--lm-file-icon-color')).toBe('#dc2626');
    expect(badge?.style.getPropertyValue('--lm-file-icon-badge-fg')).toBe('#4666e0');
  });
});
