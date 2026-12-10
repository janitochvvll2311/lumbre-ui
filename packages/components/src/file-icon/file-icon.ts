import { html, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { getIcon } from '../icon/icons.js';
import { fileIconStyles } from './file-icon.styles.js';

export type FileIconCategory =
  | 'image'
  | 'audio'
  | 'video'
  | 'text'
  | 'code'
  | 'config'
  | 'spreadsheet'
  | 'presentation'
  | 'document'
  | 'pdf'
  | 'archive'
  | 'database'
  | 'font'
  | 'design'
  | 'ebook'
  | 'cad'
  | 'executable'
  | 'certificate'
  | 'file';

export type FileIconSize = 'sm' | 'md' | 'lg';

export interface FileIconSource {
  file?: File | null;
  name?: string;
  mimeType?: string;
  extension?: string;
}

const CATEGORY_ICONS: Record<FileIconCategory, string> = {
  image: 'file-image',
  audio: 'file-audio',
  video: 'file-video',
  text: 'file-text',
  code: 'file-code',
  config: 'file-json',
  spreadsheet: 'file-spreadsheet',
  presentation: 'file-chart-column',
  document: 'file-text',
  pdf: 'file-text',
  archive: 'file-archive',
  database: 'file-database',
  font: 'file-type',
  design: 'file-pen',
  ebook: 'file-text',
  cad: 'file-box',
  executable: 'file-cog',
  certificate: 'file-key',
  file: 'file',
};

const MIME_CATEGORIES: Record<string, FileIconCategory> = {
  'application/epub+zip': 'ebook',
  'application/figma': 'design',
  'application/font-woff': 'font',
  'application/graphql': 'code',
  'application/gzip': 'archive',
  'application/illustrator': 'design',
  'application/java-archive': 'executable',
  'application/javascript': 'code',
  'application/json': 'config',
  'application/ld+json': 'config',
  'application/msword': 'document',
  'application/octet-stream': 'file',
  'application/pdf': 'pdf',
  'application/pgp-keys': 'certificate',
  'application/postscript': 'design',
  'application/rtf': 'document',
  'application/sketch': 'design',
  'application/sql': 'database',
  'application/toml': 'config',
  'application/typescript': 'code',
  'application/vnd.adobe.photoshop': 'design',
  'application/vnd.amazon.ebook': 'ebook',
  'application/vnd.debian.binary-package': 'executable',
  'application/vnd.ms-excel': 'spreadsheet',
  'application/vnd.ms-fontobject': 'font',
  'application/vnd.ms-powerpoint': 'presentation',
  'application/vnd.oasis.opendocument.presentation': 'presentation',
  'application/vnd.oasis.opendocument.spreadsheet': 'spreadsheet',
  'application/vnd.oasis.opendocument.text': 'document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'presentation',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'spreadsheet',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'document',
  'application/vnd.rar': 'archive',
  'application/x-7z-compressed': 'archive',
  'application/x-bzip2': 'archive',
  'application/x-gzip': 'archive',
  'application/x-httpd-php': 'code',
  'application/x-javascript': 'code',
  'application/x-msdownload': 'executable',
  'application/x-msi': 'executable',
  'application/x-pkcs12': 'certificate',
  'application/x-rar-compressed': 'archive',
  'application/x-rpm': 'executable',
  'application/x-sh': 'code',
  'application/x-sqlite3': 'database',
  'application/x-tar': 'archive',
  'application/x-x509-ca-cert': 'certificate',
  'application/x-xz': 'archive',
  'application/xml': 'config',
  'application/yaml': 'config',
  'application/zip': 'archive',
  'application/zstd': 'archive',
  'font/otf': 'font',
  'font/ttf': 'font',
  'font/woff': 'font',
  'font/woff2': 'font',
  'text/css': 'code',
  'text/csv': 'spreadsheet',
  'text/html': 'code',
  'text/javascript': 'code',
  'text/markdown': 'text',
  'text/tab-separated-values': 'spreadsheet',
  'text/xml': 'config',
};

const EXTENSION_CATEGORIES: Record<string, FileIconCategory> = {
  '7z': 'archive',
  aac: 'audio',
  ai: 'design',
  apk: 'executable',
  app: 'executable',
  appimage: 'executable',
  asc: 'certificate',
  avi: 'video',
  avif: 'image',
  azw: 'ebook',
  azw3: 'ebook',
  bash: 'code',
  bat: 'executable',
  bmp: 'image',
  bz2: 'archive',
  c: 'code',
  cc: 'code',
  cer: 'certificate',
  cfg: 'config',
  cjs: 'code',
  clj: 'code',
  cljs: 'code',
  cmd: 'executable',
  conf: 'config',
  cpp: 'code',
  crt: 'certificate',
  cs: 'code',
  css: 'code',
  csv: 'spreadsheet',
  cxx: 'code',
  dart: 'code',
  db: 'database',
  dbf: 'database',
  deb: 'executable',
  dmg: 'archive',
  doc: 'document',
  docx: 'document',
  dockerfile: 'config',
  dwg: 'cad',
  dxf: 'cad',
  ejs: 'code',
  elm: 'code',
  env: 'config',
  eps: 'design',
  epub: 'ebook',
  erl: 'code',
  ex: 'code',
  exe: 'executable',
  exs: 'code',
  fb2: 'ebook',
  fig: 'design',
  fish: 'code',
  flac: 'audio',
  gif: 'image',
  go: 'code',
  gpg: 'certificate',
  gql: 'code',
  graphql: 'code',
  gz: 'archive',
  h: 'code',
  hbs: 'code',
  heic: 'image',
  heif: 'image',
  hpp: 'code',
  hs: 'code',
  htm: 'code',
  html: 'code',
  ico: 'image',
  iges: 'cad',
  igs: 'cad',
  indd: 'design',
  ini: 'config',
  iso: 'archive',
  jar: 'executable',
  java: 'code',
  jks: 'certificate',
  jpeg: 'image',
  jpg: 'image',
  js: 'code',
  json: 'config',
  json5: 'config',
  jsonc: 'config',
  jsx: 'code',
  key: 'certificate',
  kt: 'code',
  kts: 'code',
  less: 'code',
  lock: 'config',
  log: 'text',
  lua: 'code',
  m4a: 'audio',
  m4v: 'video',
  md: 'text',
  mdb: 'database',
  mjs: 'code',
  mkv: 'video',
  mobi: 'ebook',
  mov: 'video',
  mp3: 'audio',
  mp4: 'video',
  mpeg: 'video',
  mpg: 'video',
  msi: 'executable',
  numbers: 'spreadsheet',
  oga: 'audio',
  ogg: 'audio',
  ogv: 'video',
  opus: 'audio',
  ods: 'spreadsheet',
  odt: 'document',
  odp: 'presentation',
  otf: 'font',
  pages: 'document',
  pem: 'certificate',
  pfx: 'certificate',
  php: 'code',
  p12: 'certificate',
  plist: 'config',
  png: 'image',
  ppt: 'presentation',
  pptx: 'presentation',
  properties: 'config',
  ps1: 'code',
  psd: 'design',
  py: 'code',
  rar: 'archive',
  rb: 'code',
  rpm: 'executable',
  rs: 'code',
  rtf: 'document',
  sass: 'code',
  scala: 'code',
  scss: 'code',
  sh: 'code',
  sketch: 'design',
  sql: 'database',
  sqlite: 'database',
  sqlite3: 'database',
  stl: 'cad',
  step: 'cad',
  stp: 'cad',
  svelte: 'code',
  swift: 'code',
  tar: 'archive',
  tbz2: 'archive',
  tgz: 'archive',
  tif: 'image',
  tiff: 'image',
  toml: 'config',
  ts: 'code',
  tsv: 'spreadsheet',
  tsx: 'code',
  ttf: 'font',
  txt: 'text',
  vue: 'code',
  war: 'executable',
  wav: 'audio',
  webm: 'video',
  webp: 'image',
  wma: 'audio',
  woff: 'font',
  woff2: 'font',
  xd: 'design',
  xls: 'spreadsheet',
  xlsx: 'spreadsheet',
  xml: 'config',
  xz: 'archive',
  yaml: 'config',
  yml: 'config',
  zip: 'archive',
  zsh: 'code',
  zst: 'archive',
};

const SPECIAL_NAMES: Record<string, FileIconCategory> = {
  '.babelrc': 'config',
  '.dockerignore': 'config',
  '.editorconfig': 'config',
  '.eslintrc': 'config',
  '.gitattributes': 'config',
  '.gitignore': 'config',
  '.npmrc': 'config',
  '.prettierrc': 'config',
  dockerfile: 'config',
  licence: 'text',
  license: 'text',
  makefile: 'code',
  notice: 'text',
  readme: 'text',
};

/** Normalizes an extension, stripping a leading dot and rejecting unsafe values. */
function normalizeExtension(value: string): string {
  const extension = value.trim().replace(/^\./, '').toLowerCase();
  if (!extension || extension.length > 8 || !/^[a-z0-9]+$/.test(extension)) return '';
  return extension;
}

function nameExtension(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? '';
  const dot = base.lastIndexOf('.');
  if (dot < 0 || dot === base.length - 1) return '';
  return normalizeExtension(base.slice(dot + 1));
}

function categoryFromMime(mimeType: string): FileIconCategory | null {
  const type = mimeType.toLowerCase().split(';')[0]?.trim() ?? '';
  if (!type) return null;

  const exact = MIME_CATEGORIES[type];
  if (exact) return exact;
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('audio/')) return 'audio';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('font/')) return 'font';
  if (type.startsWith('text/')) return 'text';
  return null;
}

function categoryFromName(name: string, extension: string): FileIconCategory {
  const base = name.split(/[\\/]/).pop()?.toLowerCase() ?? '';
  const special = SPECIAL_NAMES[base];
  if (special) return special;
  if (base.startsWith('.env')) return 'config';
  if (base.endsWith('.dockerfile')) return 'config';
  if (extension) return EXTENSION_CATEGORIES[extension] ?? 'file';
  return 'file';
}

/** Resolves the icon category from the file, explicit MIME or name. */
export function resolveFileIconCategory(source: FileIconSource = {}): FileIconCategory {
  const name = source.name || source.file?.name || '';
  const extension = resolveFileIconExtension({ ...source, name });
  const mimeType = source.mimeType || source.file?.type || '';
  const fromMime = categoryFromMime(mimeType);

  if (fromMime && fromMime !== 'text' && fromMime !== 'file') return fromMime;

  const fromName = categoryFromName(name, extension);
  if (fromName !== 'file') return fromName;

  return fromMime ?? 'file';
}

/** Resolves the lowercase extension used by the badge. */
export function resolveFileIconExtension(source: FileIconSource = {}): string {
  if (source.extension) return normalizeExtension(source.extension);
  return nameExtension(source.name || source.file?.name || '');
}

/**
 * A MIME-aware file icon with the extension drawn over the document shape.
 *
 * It is presentational: it never reads or uploads the file. The category is
 * inferred from the MIME type or extension, and the extension badge is part of
 * the icon. Use `label` when the icon stands alone; without it the icon is
 * decorative and the surrounding text should name the file.
 *
 * @summary File icon by MIME type with an integrated extension badge.
 *
 * @customElement lm-file-icon
 *
 * @part base - The icon wrapper.
 * @part icon - The SVG document shape.
 * @part extension - The extension badge inside the icon.
 *
 * @cssprop --lm-file-icon-size - Width and height of the icon.
 * @cssprop --lm-file-icon-color - Icon color.
 * @cssprop --lm-file-icon-badge-bg - Extension badge background.
 * @cssprop --lm-file-icon-badge-fg - Extension badge text color.
 * @cssprop --lm-file-icon-badge-radius - Extension badge radius.
 */
export class LmFileIcon extends LumbreElement {
  static styles = fileIconStyles;

  static properties = {
    file: { attribute: false },
    name: { type: String },
    mimeType: { attribute: 'mime-type', type: String },
    extension: { type: String },
    label: { type: String },
    size: { type: String, reflect: true },
  };

  /** File supplying the name, MIME type and extension. */
  declare file: File | undefined;
  /** Display name used when there is no file or to override its name. */
  declare name: string;
  /** MIME type override when there is no file. */
  declare mimeType: string;
  /** Extension override. A leading dot is ignored. */
  declare extension: string;
  /** Accessible name. When empty the icon is decorative. */
  declare label: string;
  /** Icon size. */
  declare size: FileIconSize;

  constructor() {
    super();
    this.file = undefined;
    this.name = '';
    this.mimeType = '';
    this.extension = '';
    this.label = '';
    this.size = 'md';
  }

  /** Resolved category currently rendered. */
  get category(): FileIconCategory {
    return resolveFileIconCategory(this);
  }

  protected render() {
    const category = this.category;
    const extension = resolveFileIconExtension(this).toUpperCase();
    const svg = getIcon(CATEGORY_ICONS[category]) ?? getIcon('file');

    return html`
      <span
        part="base"
        class="base"
        role=${this.label ? 'img' : nothing}
        aria-label=${this.label || nothing}
        aria-hidden=${this.label ? nothing : 'true'}
      >
        <span part="icon" class="icon">${svg ? unsafeSVG(svg) : nothing}</span>
        ${extension ? html`<span part="extension" class="extension">${extension}</span>` : nothing}
      </span>
    `;
  }
}

defineElement('lm-file-icon', LmFileIcon);

declare global {
  interface HTMLElementTagNameMap {
    'lm-file-icon': LmFileIcon;
  }
}
