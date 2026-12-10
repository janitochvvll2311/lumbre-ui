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
    ['package.json', 'application/json', 'config'],
    ['report.pdf', 'application/pdf', 'pdf'],
    ['bundle.zip', 'application/zip', 'archive'],
    ['data.sqlite', 'application/octet-stream', 'database'],
    ['font.woff2', 'font/woff2', 'font'],
    ['mockup.fig', 'application/octet-stream', 'design'],
    ['book.epub', 'application/epub+zip', 'ebook'],
    ['model.stl', 'application/octet-stream', 'cad'],
    ['setup.exe', 'application/x-msdownload', 'executable'],
    ['cert.pem', 'application/x-pem-file', 'certificate'],
    ['unknown.zzz', 'application/octet-stream', 'file'],
  ])('resolves %s (%s) as %s', (name, type, category) => {
    expect(resolveFileIconCategory({ file: file(name, type) })).toBe(category);
  });

  it('prefers a specific name extension over a generic text MIME type', () => {
    expect(resolveFileIconCategory({ file: file('data.csv', 'text/plain') })).toBe('spreadsheet');
  });

  it('prefers a specific MIME type over a misleading extension', () => {
    expect(resolveFileIconCategory({ file: file('photo.txt', 'image/png') })).toBe('image');
  });

  it('detects special filenames without an extension', () => {
    expect(resolveFileIconCategory({ name: 'Dockerfile' })).toBe('config');
    expect(resolveFileIconCategory({ name: 'Makefile' })).toBe('code');
    expect(resolveFileIconCategory({ name: '.gitignore' })).toBe('config');
    expect(resolveFileIconCategory({ name: '.env.local' })).toBe('config');
  });

  it('accepts explicit MIME and extension values', () => {
    expect(resolveFileIconCategory({ name: 'file', mimeType: 'application/pdf' })).toBe('pdf');
    expect(resolveFileIconCategory({ name: 'file', extension: '.xlsx' })).toBe('spreadsheet');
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

  it('works without a file', async () => {
    const icon = createIcon({ name: 'notes.md' });
    await icon.updateComplete;

    expect(icon.category).toBe('text');
    expect(icon.shadowRoot?.querySelector('[part~="extension"]')?.textContent).toBe('MD');
  });

  it('exposes an accessible name when label is set', async () => {
    const icon = createIcon({ name: 'photo.png', label: 'Photo' });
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
});
