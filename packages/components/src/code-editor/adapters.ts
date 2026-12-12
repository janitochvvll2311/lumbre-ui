/** Selection information reported by a text editor. */
export interface CodeEditorSelection {
  /** Selection start offset. */
  start: number;
  /** Selection end offset. */
  end: number;
  /** One-based line at the selection start. */
  line: number;
  /** One-based column at the selection start. */
  column: number;
}

/** Status information shown by the editor. */
export interface CodeEditorStatus {
  /** Canonical language id. */
  language: string;
  /** One-based line. */
  line: number;
  /** One-based column. */
  column: number;
  /** Optional engine message. */
  message: string;
}

/** Context handed to an editor adapter when it mounts. */
export interface CodeEditorAdapterContext {
  /** Host element where the adapter mounts its UI. */
  readonly host: HTMLElement;
  /** Current value. */
  readonly value: string;
  /** Resolved language id. */
  readonly language: string;
  /** Accessible name. */
  readonly label: string;
  /** Whether editing is disabled. */
  readonly readOnly: boolean;
  /** Reports a user edit. */
  emitInput(value: string, selection?: { start: number; end: number }): void;
  /** Reports a committed change. */
  emitChange(value: string): void;
  /** Requests the host save intent. */
  requestSave(): void;
  /** Updates the status row. */
  updateStatus(status: Partial<CodeEditorStatus>): void;
}

/** Live editing session owned by an adapter. */
export interface CodeEditorSession {
  /** Replaces the value without emitting input. */
  setValue(value: string): void;
  /** Current value. */
  getValue(): string;
  /** Updates read-only state. */
  setReadOnly(readOnly: boolean): void;
  /** Focuses the editing surface. */
  focus(): void;
  /** Releases listeners and DOM. */
  destroy(): void;
  /** Restores a selection when the engine supports it. */
  setSelection?(start: number, end: number): void;
}

/** A pluggable editor engine. */
export interface CodeEditorAdapter {
  /** Unique identifier used by the `adapter` attribute. */
  id: string;
  /** Optional language ids handled by this adapter. */
  languages?: readonly string[];
  /** Higher values are tried first in the global registry. */
  priority?: number;
  /** Mounts the engine in the host and returns its session. */
  mount(
    host: HTMLElement,
    context: CodeEditorAdapterContext,
  ): CodeEditorSession | Promise<CodeEditorSession>;
}

interface RegisteredAdapter {
  adapter: CodeEditorAdapter;
  order: number;
}

const globalAdapters = new Map<string, RegisteredAdapter>();
let registrationOrder = 0;

/**
 * Registers an editor adapter for every `lm-code-editor` instance.
 *
 * Registering another adapter with the same id replaces it. Instance adapters
 * always win. The built-in textarea engine is not part of the registry; it is
 * selected with an empty `adapter` or `adapter="textarea"`.
 *
 * @param adapter Adapter to register.
 * @returns A disposer that removes this exact adapter.
 */
export function registerCodeEditorAdapter(adapter: CodeEditorAdapter): () => void {
  const registered: RegisteredAdapter = { adapter, order: (registrationOrder += 1) };
  globalAdapters.set(adapter.id, registered);

  return () => {
    if (globalAdapters.get(adapter.id) === registered) globalAdapters.delete(adapter.id);
  };
}

/** Removes a globally registered adapter by id. */
export function unregisterCodeEditorAdapter(id: string): boolean {
  return globalAdapters.delete(id);
}

/** Globally registered adapters, highest priority and most recent first. */
export function getCodeEditorAdapters(): readonly CodeEditorAdapter[] {
  return [...globalAdapters.values()]
    .sort((a, b) => {
      const priority = (b.adapter.priority ?? 0) - (a.adapter.priority ?? 0);
      return priority !== 0 ? priority : b.order - a.order;
    })
    .map((entry) => entry.adapter);
}

/** Resolves an adapter by id, checking instance adapters before the registry. */
export function resolveCodeEditorAdapter(
  id: string,
  instanceAdapters: readonly CodeEditorAdapter[] = [],
): CodeEditorAdapter | undefined {
  return [...instanceAdapters, ...getCodeEditorAdapters()].find((adapter) => adapter.id === id);
}
