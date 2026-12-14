/**
 * One reversible step in a {@link CommandHistory}.
 *
 * Entries are pure: `apply` returns the next state and `revert` returns the
 * previous one. They must not mutate their argument or keep DOM nodes, so the
 * same contract works for an editor value and for a navigation path.
 */
export interface HistoryEntry<T> {
  /** Short description for UI that shows the next undo or redo step. */
  label?: string;
  /** Returns the state after applying the entry. */
  apply(state: T): T;
  /** Returns the state before the entry. */
  revert(state: T): T;
}

/** Options for {@link CommandHistory}. */
export interface CommandHistoryOptions<T> {
  /**
   * Maximum number of undo steps. Defaults to `100`; zero, negative or
   * non-finite values keep every step.
   */
  limit?: number;
  /**
   * Merges a new entry with the previous one when it returns `true`. Use it to
   * group a burst of keystrokes or pointer moves into a single step.
   */
  coalesce?: (previous: HistoryEntry<T>, next: HistoryEntry<T>) => boolean;
}

const DEFAULT_LIMIT = 100;

/** Combines several entries into one reversible step. */
function compose<T>(entries: readonly HistoryEntry<T>[]): HistoryEntry<T> {
  return {
    ...(entries.at(-1) ?? {}),
    label: entries.at(-1)?.label,
    apply: (state) => entries.reduce((current, entry) => entry.apply(current), state),
    revert: (state) => entries.reduceRight((current, entry) => entry.revert(current), state),
  };
}

/**
 * A DOM-free undo and redo stack of pure state transitions.
 *
 * `CommandHistory` holds no state of its own: callers pass the current state to
 * `execute`, `undo` and `redo` and receive the next one, which keeps it usable
 * in editors, routers and any other source of reversible commands. It never
 * touches `window`, `document` or timers, so it is safe during SSR.
 *
 * @example
 * ```ts
 * const history = new CommandHistory<string>({ limit: 50 });
 * let value = history.execute({ apply: () => 'a', revert: () => '' }, '');
 * value = history.undo(value); // ''
 * value = history.redo(value); // 'a'
 * ```
 */
export class CommandHistory<T> {
  private readonly limit: number;
  private readonly coalesce?: (previous: HistoryEntry<T>, next: HistoryEntry<T>) => boolean;
  private readonly listeners = new Set<() => void>();
  private past: HistoryEntry<T>[] = [];
  private future: HistoryEntry<T>[] = [];

  constructor(options: CommandHistoryOptions<T> = {}) {
    const limit = options.limit ?? DEFAULT_LIMIT;
    this.limit =
      Number.isFinite(limit) && limit > 0
        ? Math.max(1, Math.floor(limit))
        : Number.POSITIVE_INFINITY;
    this.coalesce = options.coalesce;
  }

  /** Whether {@link undo} has a step to revert. */
  get canUndo(): boolean {
    return this.past.length > 0;
  }

  /** Whether {@link redo} has a step to reapply. */
  get canRedo(): boolean {
    return this.future.length > 0;
  }

  /** Label of the next undo step, if the entry declares one. */
  get undoLabel(): string | undefined {
    return this.past.at(-1)?.label;
  }

  /** Label of the next redo step, if the entry declares one. */
  get redoLabel(): string | undefined {
    return this.future.at(-1)?.label;
  }

  /**
   * Applies an entry, records it as one undo step and discards the redo stack.
   *
   * @returns The state after `entry.apply(state)`.
   */
  execute(entry: HistoryEntry<T>, state: T): T {
    const next = entry.apply(state);
    this.future = [];
    const previous = this.past.at(-1);
    if (previous && this.coalesce?.(previous, entry)) {
      this.past[this.past.length - 1] = compose([previous, entry]);
    } else {
      this.past.push(entry);
    }
    this.trim();
    this.notify();
    return next;
  }

  /**
   * Applies several entries and records them as a single undo step.
   *
   * @returns The state after the last entry, or `state` for an empty batch.
   */
  batch(entries: readonly HistoryEntry<T>[], state: T): T {
    if (entries.length === 0) return state;
    const next = entries.reduce((current, entry) => entry.apply(current), state);
    this.future = [];
    this.past.push(compose([...entries]));
    this.trim();
    this.notify();
    return next;
  }

  /**
   * Reverts the last step.
   *
   * @returns The previous state, or `state` when there is nothing to undo.
   */
  undo(state: T): T {
    const entry = this.past.pop();
    if (!entry) return state;
    const next = entry.revert(state);
    this.future.push(entry);
    this.notify();
    return next;
  }

  /**
   * Reapplies the last undone step.
   *
   * @returns The next state, or `state` when there is nothing to redo.
   */
  redo(state: T): T {
    const entry = this.future.pop();
    if (!entry) return state;
    const next = entry.apply(state);
    this.past.push(entry);
    this.notify();
    return next;
  }

  /** Forgets every step and notifies subscribers once. */
  clear(): void {
    if (this.past.length === 0 && this.future.length === 0) return;
    this.past = [];
    this.future = [];
    this.notify();
  }

  /** Drops the redo stack without changing the undo stack. */
  discardFuture(): void {
    if (this.future.length === 0) return;
    this.future = [];
    this.notify();
  }

  /**
   * Replaces the last undo step with the result of `update`, keeping both stack
   * lengths.
   *
   * Use it when the state after a recorded step changed without a new
   * transition, such as replacing the current URL. Does nothing when there is
   * no step to amend.
   */
  amend(update: (entry: HistoryEntry<T>) => HistoryEntry<T>): void {
    const top = this.past.at(-1);
    if (!top) return;
    const next = update(top);
    if (!next || next === top) return;
    this.past[this.past.length - 1] = next;
    this.notify();
  }

  /**
   * Calls `listener` after every change to the stacks.
   *
   * @returns An unsubscribe function.
   */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private trim(): void {
    const excess = this.past.length - this.limit;
    if (excess > 0) this.past.splice(0, excess);
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}

/**
 * A list of submitted lines for a prompt, shell or REPL.
 *
 * This is intentionally not a {@link CommandHistory}: navigation needs an
 * ordered list, and a PTY may provide it asynchronously. Implementations can
 * keep the list locally ({@link LocalPromptHistory}) or proxy a remote one.
 * `lm-prompt` accepts any source and falls back to its own local list.
 */
export interface PromptHistory {
  /** Submitted entries, oldest first. */
  entries(): readonly string[] | Promise<readonly string[]>;
  /** Records one submitted line. */
  add(entry: string): void | Promise<void>;
  /** Forgets every entry. */
  clear?(): void | Promise<void>;
  /** Notifies when the entries change externally. */
  subscribe?(listener: () => void): () => void;
}

/** Options for {@link LocalPromptHistory}. */
export interface LocalPromptHistoryOptions {
  /** Maximum retained entries. Defaults to `100`; `<= 0` keeps every entry. */
  limit?: number;
}

/** In-memory {@link PromptHistory} used when no remote source is provided. */
export class LocalPromptHistory implements PromptHistory {
  private readonly limit: number;
  private readonly listeners = new Set<() => void>();
  private items: string[] = [];

  constructor(options: LocalPromptHistoryOptions = {}) {
    const limit = options.limit ?? DEFAULT_LIMIT;
    this.limit =
      Number.isFinite(limit) && limit > 0
        ? Math.max(1, Math.floor(limit))
        : Number.POSITIVE_INFINITY;
  }

  /** Submitted entries, oldest first. */
  entries(): readonly string[] {
    return this.items;
  }

  /** Appends a submitted line and trims the oldest when the limit is reached. */
  add(entry: string): void {
    const text = String(entry);
    if (!text) return;
    this.items.push(text);
    const excess = this.items.length - this.limit;
    if (excess > 0) this.items.splice(0, excess);
    this.notify();
  }

  /** Forgets every entry. */
  clear(): void {
    if (this.items.length === 0) return;
    this.items = [];
    this.notify();
  }

  /** Calls `listener` after every change. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}
