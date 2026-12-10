import type { Watcher } from './behavior.js';

export type DropRejectReason = 'type' | 'size' | 'count' | 'multiple' | 'rejected';

export interface DropRejectedFile {
  file: File;
  reason: DropRejectReason;
}

/** Generic payload extracted from a DataTransfer. */
export interface DropPayload {
  /** Original transfer, kept for advanced consumers. */
  dataTransfer: DataTransfer;
  /** Available MIME types, including `Files`. */
  types: string[];
  /** Raw files from the transfer, before validation. */
  files: File[];
  /** URLs found in `text/uri-list` or a URL-shaped `text/plain`. */
  links: string[];
  /** `text/plain` content. */
  text: string;
  /** `text/html` content. */
  html: string;
  /** All readable string payloads keyed by MIME type. */
  data: Record<string, string>;
}

/** Validated result of a drop or paste. */
export interface DropResult {
  payload: DropPayload;
  /** Files that passed validation. */
  files: File[];
  /** Files rejected by type, size, count or a generic predicate. */
  rejected: DropRejectedFile[];
  /** Whether the drop is accepted, including non-file payloads. */
  accepted: boolean;
}

export interface DropzoneWatcherOptions {
  /** File filter using the native `accept` syntax or a predicate. */
  accept?: string | ((file: File) => boolean);
  /** Allows more than one file. Defaults to `false`. */
  multiple?: boolean;
  /** Maximum number of accepted files. */
  maxFiles?: number;
  /** Minimum file size in bytes. */
  minSize?: number;
  /** Maximum file size in bytes. */
  maxSize?: number;
  /** Accepts file drops from the clipboard. Defaults to `false`. */
  paste?: boolean;
  /** Traverses dropped directories. Defaults to `false`. */
  directories?: boolean;
  /** Maximum directory depth. Defaults to `4`. */
  maxDepth?: number;
  /** Optional predicate for the whole payload. */
  acceptDrop?: (payload: DropPayload) => boolean;
  /** Suspends interaction. */
  disabled?: () => boolean;
  /** Called after a drop or paste is validated. */
  onDrop?: (result: DropResult) => void;
  /** Called when the active drag state changes. */
  onDragStateChange?: (state: { active: boolean }) => void;
}

interface FileSystemEntryLike {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  file?: (success: (file: File) => void, error?: (error: unknown) => void) => void;
  createReader?: () => FileSystemDirectoryReaderLike;
}

interface FileSystemDirectoryReaderLike {
  readEntries: (
    success: (entries: FileSystemEntryLike[]) => void,
    error?: (error: unknown) => void,
  ) => void;
}

interface DataTransferItemWithEntry {
  webkitGetAsEntry?: () => FileSystemEntryLike | null;
}

/** Parses the native `accept` syntax into normalized tokens. */
export function parseAccept(accept: string): string[] {
  return accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
}

/** Returns whether a file matches the native `accept` syntax. */
export function fileMatchesAccept(file: File, accept: string): boolean {
  const tokens = parseAccept(accept);
  if (tokens.length === 0) return true;

  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith('.')) return name.endsWith(token);
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

/** Returns whether a transfer carries something a dropzone can handle. */
export function hasDropData(transfer: DataTransfer | null): boolean {
  if (!transfer) return false;
  return (transfer.types?.length ?? 0) > 0;
}

function parseLinks(uriList: string, text: string): string[] {
  const links = new Set<string>();
  for (const line of uriList.split(/\r?\n/)) {
    const value = line.trim();
    if (!value || value.startsWith('#')) continue;
    links.add(value);
  }

  const textValue = text.trim();
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(textValue) || /^mailto:/i.test(textValue)) {
    links.add(textValue);
  }

  return [...links];
}

/** Extracts files, links, text, HTML and custom string payloads synchronously. */
export function extractDropPayload(transfer: DataTransfer): DropPayload {
  const types = Array.from(transfer.types ?? []);
  const data: Record<string, string> = {};

  for (const type of types) {
    if (type === 'Files') continue;
    try {
      const value = transfer.getData(type);
      if (value) data[type] = value;
    } catch {
      // Some browsers throw for protected or binary types.
    }
  }

  const text = data['text/plain'] ?? '';
  const html = data['text/html'] ?? '';
  const uriList = data['text/uri-list'] ?? '';

  return {
    dataTransfer: transfer,
    types,
    files: Array.from(transfer.files ?? []),
    links: parseLinks(uriList, text),
    text,
    html,
    data,
  };
}

function readDirectory(reader: FileSystemDirectoryReaderLike): Promise<FileSystemEntryLike[]> {
  return new Promise((resolve) => {
    const entries: FileSystemEntryLike[] = [];
    const readBatch = (): void => {
      reader.readEntries(
        (batch) => {
          if (batch.length === 0) {
            resolve(entries);
            return;
          }
          entries.push(...batch);
          readBatch();
        },
        () => resolve(entries),
      );
    };
    readBatch();
  });
}

function readEntryFile(entry: FileSystemEntryLike): Promise<File | null> {
  return new Promise((resolve) => {
    if (!entry.file) {
      resolve(null);
      return;
    }
    entry.file(
      (file) => resolve(file),
      () => resolve(null),
    );
  });
}

/** Collects files from captured file system entries, optionally traversing directories. */
export async function filesFromEntries(
  entries: readonly FileSystemEntryLike[],
  options: { directories?: boolean; maxDepth?: number; maxFiles?: number } = {},
): Promise<File[]> {
  const files: File[] = [];
  const maxDepth = options.maxDepth ?? 4;
  const maxFiles = options.maxFiles ?? Number.POSITIVE_INFINITY;

  const walk = async (batch: readonly FileSystemEntryLike[], depth: number): Promise<void> => {
    for (const entry of batch) {
      if (files.length >= maxFiles) return;
      if (entry.isFile) {
        const file = await readEntryFile(entry);
        if (file) files.push(file);
        continue;
      }
      if (entry.isDirectory && options.directories && depth < maxDepth && entry.createReader) {
        const children = await readDirectory(entry.createReader());
        await walk(children, depth + 1);
      }
    }
  };

  await walk(entries, 0);
  return files;
}

function captureEntries(transfer: DataTransfer): FileSystemEntryLike[] {
  const items = Array.from(transfer.items ?? []);
  const entries: FileSystemEntryLike[] = [];
  for (const item of items) {
    try {
      const entry = (item as DataTransferItemWithEntry).webkitGetAsEntry?.();
      if (entry) entries.push(entry);
    } catch {
      // Ignore unsupported items.
    }
  }
  return entries;
}

function hasDirectory(entries: readonly FileSystemEntryLike[]): boolean {
  return entries.some((entry) => entry.isDirectory);
}

function hasNonFilePayload(payload: DropPayload): boolean {
  if (payload.links.length > 0) return true;
  if (payload.text.trim() || payload.html.trim()) return true;
  return payload.types.some((type) => type !== 'Files');
}

/**
 * Generic drag-and-drop controller for files, links, text, HTML and custom
 * MIME payloads.
 *
 * It stays UI-agnostic: the host element is decorated with `data-drop-active`
 * while a drag is over it, and `lm-drag-enter`, `lm-drag-leave` and `lm-drop`
 * events are dispatched on the host. Consumers decide how to render or use the
 * payload. `lm-dropzone` is the visual wrapper.
 */
export class DropzoneWatcher implements Watcher {
  private readonly host: HTMLElement;
  private readonly options: DropzoneWatcherOptions;
  private depth = 0;
  private active = false;
  private destroyed = false;

  constructor(host: HTMLElement, options: DropzoneWatcherOptions = {}) {
    this.host = host;
    this.options = options;
    host.addEventListener('dragenter', this.handleDragEnter);
    host.addEventListener('dragover', this.handleDragOver);
    host.addEventListener('dragleave', this.handleDragLeave);
    host.addEventListener('drop', this.handleDrop);
    host.addEventListener('paste', this.handlePaste);
  }

  /** Whether a valid drag is currently over the host. */
  get dragging(): boolean {
    return this.active;
  }

  /** Validates files without emitting a drop. */
  validate(files: readonly File[]): { accepted: File[]; rejected: DropRejectedFile[] } {
    const accepted: File[] = [];
    const rejected: DropRejectedFile[] = [];
    const accept = this.options.accept;
    const multiple = this.options.multiple ?? false;
    const maxFiles = this.options.maxFiles;
    const minSize = this.options.minSize;
    const maxSize = this.options.maxSize;

    for (const file of files) {
      const matches =
        typeof accept === 'function'
          ? accept(file)
          : accept
            ? fileMatchesAccept(file, accept)
            : true;
      if (!matches) {
        rejected.push({ file, reason: 'type' });
        continue;
      }
      if (
        (minSize !== undefined && file.size < minSize) ||
        (maxSize !== undefined && file.size > maxSize)
      ) {
        rejected.push({ file, reason: 'size' });
        continue;
      }
      if (!multiple && accepted.length >= 1) {
        rejected.push({ file, reason: 'multiple' });
        continue;
      }
      if (maxFiles !== undefined && accepted.length >= maxFiles) {
        rejected.push({ file, reason: 'count' });
        continue;
      }
      accepted.push(file);
    }

    return { accepted, rejected };
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.host.removeEventListener('dragenter', this.handleDragEnter);
    this.host.removeEventListener('dragover', this.handleDragOver);
    this.host.removeEventListener('dragleave', this.handleDragLeave);
    this.host.removeEventListener('drop', this.handleDrop);
    this.host.removeEventListener('paste', this.handlePaste);
    this.setActive(false);
  }

  private isDisabled(): boolean {
    return this.options.disabled?.() ?? false;
  }

  private setActive(active: boolean): void {
    if (this.active === active) return;
    this.active = active;
    if (active) this.host.setAttribute('data-drop-active', '');
    else this.host.removeAttribute('data-drop-active');
    this.options.onDragStateChange?.({ active });
    this.dispatch('lm-drag-' + (active ? 'enter' : 'leave'), { active });
  }

  private dispatch(type: string, detail: unknown): void {
    this.host.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  private readonly handleDragEnter = (event: DragEvent): void => {
    if (this.isDisabled() || !hasDropData(event.dataTransfer)) return;
    event.preventDefault();
    this.depth += 1;
    if (this.depth === 1) this.setActive(true);
  };

  private readonly handleDragOver = (event: DragEvent): void => {
    if (this.isDisabled() || !hasDropData(event.dataTransfer)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    if (!this.active) {
      this.depth = Math.max(1, this.depth);
      this.setActive(true);
    }
  };

  private readonly handleDragLeave = (event: DragEvent): void => {
    if (this.isDisabled()) return;
    if (event.dataTransfer) event.preventDefault();
    this.depth = Math.max(0, this.depth - 1);
    if (this.depth === 0) this.setActive(false);
  };

  private readonly handleDrop = (event: DragEvent): void => {
    if (this.isDisabled() || !event.dataTransfer) return;
    event.preventDefault();
    this.depth = 0;
    this.setActive(false);
    void this.processDrop(event.dataTransfer);
  };

  private readonly handlePaste = (event: ClipboardEvent): void => {
    if (this.isDisabled() || !this.options.paste || !event.clipboardData) return;
    if (!hasDropData(event.clipboardData)) return;
    event.preventDefault();
    void this.processDrop(event.clipboardData);
  };

  private async processDrop(transfer: DataTransfer): Promise<void> {
    const payload = extractDropPayload(transfer);
    let files = payload.files;

    if (this.options.directories) {
      const entries = captureEntries(transfer);
      if (hasDirectory(entries)) {
        files = await filesFromEntries(entries, {
          directories: true,
          maxDepth: this.options.maxDepth,
          maxFiles: this.options.maxFiles,
        });
      }
    }

    const resolved: DropPayload = { ...payload, files };
    const { accepted, rejected } = this.validate(files);
    const genericAccepted = this.options.acceptDrop?.(resolved) ?? true;

    if (!genericAccepted) {
      for (const file of accepted.splice(0)) rejected.push({ file, reason: 'rejected' });
    }

    const acceptedResult = genericAccepted && (accepted.length > 0 || hasNonFilePayload(resolved));
    const result: DropResult = {
      payload: resolved,
      files: accepted,
      rejected,
      accepted: acceptedResult,
    };

    this.options.onDrop?.(result);
    this.dispatch('lm-drop', result);
  }
}
