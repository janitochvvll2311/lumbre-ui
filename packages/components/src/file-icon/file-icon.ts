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
  | 'data'
  | 'web'
  | 'shell'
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
  | 'binary'
  | 'certificate'
  | 'folder'
  | 'link'
  | 'file';

export type FileIconKind = 'file' | 'directory' | 'link';
export type FileIconSize = 'sm' | 'md' | 'lg';

export interface FileIconSource {
  file?: File | null;
  name?: string;
  mimeType?: string;
  extension?: string;
  kind?: FileIconKind;
}

const CATEGORY_ICONS: Record<FileIconCategory, string> = {
  image: 'image',
  audio: 'music',
  video: 'film',
  text: 'text',
  code: 'square-code',
  config: 'braces',
  data: 'file-json',
  web: 'globe',
  shell: 'terminal',
  spreadsheet: 'table',
  presentation: 'presentation',
  document: 'file-text',
  pdf: 'file-text',
  archive: 'archive',
  database: 'database',
  font: 'type',
  design: 'palette',
  ebook: 'book-open',
  cad: 'box',
  executable: 'square-terminal',
  binary: 'binary',
  certificate: 'key-round',
  folder: 'folder',
  link: 'link',
  file: 'file',
};

interface FileIconDefinition {
  category: FileIconCategory;
  /**
   * MIME pattern. Supported forms:
   * `family/subtype.ext`, `family/subtype.{ext1, ext2}`,
   * `family/subtype.*`, `family/subtype`, `family/{sub1, sub2}`,
   * `family/*`, `family`, `*` or an empty string.
   */
  match: string;
}

interface FileIconPattern {
  category: FileIconCategory;
  family: string;
  subtypes: readonly string[];
  extensions: readonly string[];
  score: readonly [number, number, number];
  order: number;
}

/**
 * Built-in catalog. Specificity is scored, so declaration order only breaks
 * ties; the generic fallback stays last.
 */
const FILE_ICON_DEFINITIONS: readonly FileIconDefinition[] = [
  { category: 'image', match: 'image/*' },
  { category: 'audio', match: 'audio/*' },
  { category: 'video', match: 'video/*' },
  { category: 'font', match: 'font' },
  { category: 'text', match: 'text/*' },
  { category: 'cad', match: 'model/*' },

  { category: 'text', match: 'text/plain.*' },
  { category: 'data', match: 'text/plain.json' },
  {
    category: 'config',
    match: 'text/plain.{yaml,yml,toml,ini,cfg,conf,env,properties}',
  },
  { category: 'web', match: 'text/plain.{html,htm,css,scss,x-scss}' },
  {
    category: 'code',
    match: 'text/plain.{js,mjs,cjs,ts,tsx,jsx,py,go,rs,rb,php,java,c,h,cpp,cs,swift,kt,lua}',
  },
  { category: 'shell', match: 'text/plain.{sh,bash,zsh,fish,ps1}' },
  { category: 'spreadsheet', match: 'text/plain.{csv,tsv}' },
  { category: 'spreadsheet', match: 'text/csv' },
  { category: 'spreadsheet', match: 'text/tab-separated-values' },
  { category: 'web', match: 'text/{html,htm,css,scss,x-scss}' },
  { category: 'code', match: 'text/{javascript,ecmascript}' },
  {
    category: 'code',
    match: 'text/{x-python,x-rust,typescript,x-typescript}',
  },
  { category: 'shell', match: 'text/{x-shellscript,x-sh}' },
  { category: 'database', match: 'text/x-sql' },
  { category: 'data', match: 'text/xml' },
  { category: 'config', match: 'text/yaml' },
  { category: 'text', match: 'text/markdown' },

  { category: 'data', match: 'application/{json,ld+json,xml}' },
  { category: 'config', match: 'application/{yaml,x-yaml,toml}' },
  {
    category: 'code',
    match:
      'application/{javascript,x-javascript,typescript,x-typescript,x-httpd-php,graphql,x-python,x-rust}',
  },
  { category: 'shell', match: 'application/{x-sh,x-shellscript}' },
  { category: 'database', match: 'application/sql' },
  { category: 'binary', match: 'application/wasm' },
  { category: 'pdf', match: 'application/pdf' },
  {
    category: 'document',
    match:
      'application/{msword,rtf,vnd.openxmlformats-officedocument.wordprocessingml.document,vnd.oasis.opendocument.text}',
  },
  {
    category: 'spreadsheet',
    match:
      'application/{vnd.ms-excel,vnd.openxmlformats-officedocument.spreadsheetml.sheet,vnd.oasis.opendocument.spreadsheet}',
  },
  {
    category: 'presentation',
    match:
      'application/{vnd.ms-powerpoint,vnd.openxmlformats-officedocument.presentationml.presentation,vnd.oasis.opendocument.presentation}',
  },
  {
    category: 'archive',
    match:
      'application/{zip,x-rar-compressed,vnd.rar,x-7z-compressed,x-tar,gzip,x-gzip,x-bzip2,x-xz,zstd,x-iso9660-image}',
  },
  {
    category: 'database',
    match: 'application/{x-sqlite3,vnd.sqlite3,x-duckdb,x-msaccess,dbase}',
  },
  { category: 'font', match: 'application/{font-woff,vnd.ms-fontobject}' },
  {
    category: 'design',
    match: 'application/{illustrator,vnd.adobe.photoshop,sketch,figma,postscript}',
  },
  {
    category: 'ebook',
    match: 'application/{epub+zip,vnd.amazon.ebook,x-mobipocket-ebook}',
  },
  {
    category: 'executable',
    match:
      'application/{x-msdownload,x-msi,vnd.debian.binary-package,x-rpm,java-archive,x-appimage}',
  },
  {
    category: 'certificate',
    match: 'application/{pgp-keys,x-x509-ca-cert,x-x509-user-cert,x-pkcs12,x-pem-file}',
  },
  { category: 'file', match: '*' },
];

function parseList(value: string): string[] {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed || trimmed === '*') return ['*'];

  const content = trimmed.startsWith('{') && trimmed.endsWith('}') ? trimmed.slice(1, -1) : trimmed;
  const items = content
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length ? items : ['*'];
}

function makePattern(
  definition: FileIconDefinition,
  family: string,
  subtypes: readonly string[],
  extensions: readonly string[],
  order: number,
): FileIconPattern {
  const familyScore = family === '*' ? 0 : 1;
  const subtypeScore = subtypes.includes('*') ? 0 : subtypes.length === 1 ? 2 : 1;
  const extensionScore = extensions.includes('*') ? 0 : extensions.length === 1 ? 2 : 1;

  return {
    category: definition.category,
    family,
    subtypes,
    extensions,
    score: [familyScore, subtypeScore, extensionScore],
    order,
  };
}

function parseDefinition(definition: FileIconDefinition, order: number): FileIconPattern[] {
  const match = definition.match.trim();
  if (!match || match === '*') {
    return [makePattern(definition, '*', ['*'], ['*'], order)];
  }

  const slash = match.indexOf('/');
  const family = (slash === -1 ? match : match.slice(0, slash)).trim().toLowerCase() || '*';
  const rest = (slash === -1 ? '*' : match.slice(slash + 1)).trim() || '*';

  if (rest.endsWith('.*')) {
    return [makePattern(definition, family, parseList(rest.slice(0, -2)), ['*'], order)];
  }

  const extensionGroup = /^(.*)\.\{([^{}]*)\}$/.exec(rest);
  if (extensionGroup) {
    return [
      makePattern(
        definition,
        family,
        parseList(extensionGroup[1] ?? '*'),
        parseList(extensionGroup[2] ?? '*'),
        order,
      ),
    ];
  }

  if (!rest.includes('{')) {
    const dot = rest.lastIndexOf('.');
    if (dot > 0) {
      // A dotted subtype is ambiguous: `text/plain.csv` can mean the exact
      // MIME `text/plain.csv` or `text/plain` limited to `.csv` files. Keep
      // both interpretations and let the file decide which one matches.
      return [
        makePattern(definition, family, parseList(rest), ['*'], order),
        makePattern(
          definition,
          family,
          parseList(rest.slice(0, dot)),
          parseList(rest.slice(dot + 1)),
          order,
        ),
      ];
    }
  }

  return [makePattern(definition, family, parseList(rest), ['*'], order)];
}

function comparePatterns(a: FileIconPattern, b: FileIconPattern): number {
  for (let index = 0; index < a.score.length; index += 1) {
    const difference = (a.score[index] ?? 0) - (b.score[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return b.order - a.order;
}

/** Patterns sorted from the most specific to the most generic. */
const FILE_ICON_PATTERNS = FILE_ICON_DEFINITIONS.flatMap(parseDefinition).sort((a, b) =>
  comparePatterns(b, a),
);

function normalizeMime(mimeType: string): { family: string; subtype: string } | null {
  const type = mimeType.toLowerCase().split(';')[0]?.trim() ?? '';
  const slash = type.indexOf('/');
  if (slash <= 0 || slash === type.length - 1) return null;

  const family = type.slice(0, slash).trim();
  const subtype = type.slice(slash + 1).trim();
  if (!family || !subtype) return null;
  return { family, subtype };
}

function matchesPattern(
  pattern: FileIconPattern,
  mime: { family: string; subtype: string } | null,
  extension: string,
): boolean {
  if (pattern.family !== '*' && pattern.family !== mime?.family) return false;
  if (!pattern.subtypes.includes('*') && !pattern.subtypes.includes(mime?.subtype ?? '')) {
    return false;
  }
  return pattern.extensions.includes('*') || pattern.extensions.includes(extension);
}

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

/**
 * Resolves the icon category from a strict MIME catalog.
 *
 * It first matches an exact `family/subtype` pattern, including optional
 * extension qualifiers, then a `family/*` pattern, and finally the generic
 * `*` fallback. The extension alone never selects a category; it can only
 * refine a MIME pattern such as `text/plain.csv`.
 */
export function resolveFileIconCategory(source: FileIconSource = {}): FileIconCategory {
  if (source.kind === 'directory') return 'folder';
  if (source.kind === 'link') return 'link';

  const name = source.name || source.file?.name || '';
  const extension = resolveFileIconExtension({ ...source, name });
  const mime = normalizeMime(source.mimeType || source.file?.type || '');

  for (const pattern of FILE_ICON_PATTERNS) {
    if (matchesPattern(pattern, mime, extension)) return pattern.category;
  }

  return 'file';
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
 * resolved from a strict MIME catalog with optional extension qualifiers, and
 * the extension badge is part of the icon. Directories and symbolic links can
 * be represented with `kind`. Use `label` when the icon stands alone; without
 * it the icon is decorative and the surrounding text should name the file.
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
    kind: { type: String, reflect: true },
    color: { type: String },
    extensionColor: { attribute: 'extension-color', type: String },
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
  /** Entry kind. Directories and links override MIME detection. */
  declare kind: FileIconKind;
  /** Color applied to the document shape. Empty inherits `currentColor`. */
  declare color: string;
  /** Color applied to the extension badge text. Empty inherits the theme color. */
  declare extensionColor: string;

  constructor() {
    super();
    this.file = undefined;
    this.name = '';
    this.mimeType = '';
    this.extension = '';
    this.label = '';
    this.size = 'md';
    this.kind = 'file';
    this.color = '';
    this.extensionColor = '';
  }

  /** Resolved category currently rendered. */
  get category(): FileIconCategory {
    return resolveFileIconCategory(this);
  }

  protected render() {
    const category = this.category;
    const extension = resolveFileIconExtension(this).toUpperCase();
    const badge = extension.length > 5 ? `${extension.slice(0, 5)}…` : extension;
    const svg = getIcon(CATEGORY_ICONS[category]) ?? getIcon('file');

    return html`
      <span
        part="base"
        class="base"
        role=${this.label ? 'img' : nothing}
        aria-label=${this.label || nothing}
        aria-hidden=${this.label ? nothing : 'true'}
        style=${this.color ? `--lm-file-icon-color: ${this.color}` : nothing}
      >
        <span part="icon" class="icon">${svg ? unsafeSVG(svg) : nothing}</span>
        ${
          badge
            ? html`<span
                part="extension"
                class="extension"
                style=${
                  this.extensionColor ? `--lm-file-icon-badge-fg: ${this.extensionColor}` : nothing
                }
                >${badge}</span
              >`
            : nothing
        }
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
