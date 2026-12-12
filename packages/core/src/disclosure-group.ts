export interface DisclosureGroupItem {
  /** Identifier exposed through `activeName`. */
  readonly name: string;
}

export interface DisclosureGroupOptions<T extends DisclosureGroupItem> {
  /** Items in DOM order. */
  items: () => readonly T[];
  /** When true, only one item can stay open. */
  single: () => boolean;
  /** Reads the logical open state of an item. */
  isOpen: (item: T) => boolean;
  /** Applies an open state to an item. Must be idempotent. */
  setOpen: (item: T, open: boolean) => void;
  /** Items that cannot be opened or focused. */
  isDisabled?: (item: T) => boolean;
  /** Focuses an item, usually its summary or tab trigger. */
  focus?: (item: T) => void;
}

export type DisclosureGroupOrientation = 'vertical' | 'horizontal';

/**
 * Coordinates the open state and roving focus of a flat list of disclosures.
 *
 * The controller is DOM-agnostic: each host adapts its own items (`lm-details`,
 * `lm-panel`) and decides how to apply `open`. It does not animate; every item
 * owns its own disclosure animation, so several items can open or close in the
 * same batch.
 *
 * In single mode, requesting one item open closes the previously active item in
 * the same batch, without re-entering the host event handler.
 */
export class DisclosureGroupController<T extends DisclosureGroupItem> {
  private readonly options: DisclosureGroupOptions<T>;
  private active: T | null = null;
  private reconciling = false;

  constructor(options: DisclosureGroupOptions<T>) {
    this.options = options;
  }

  /** Name of the most recently requested open item, when it has one. */
  get activeName(): string {
    return this.active?.name ?? '';
  }

  /** Most recently requested open item. */
  get activeItem(): T | null {
    return this.active;
  }

  /** Whether the controller is applying a batch of changes. */
  get isReconciling(): boolean {
    return this.reconciling;
  }

  /** Marks an item as the active one without changing its state. */
  activate(item: T | null): void {
    this.active = item;
  }

  /**
   * Requests an open state for an item.
   *
   * In single mode every other open item closes first. Returns the resulting
   * open state.
   */
  request(item: T, open: boolean): boolean {
    if (open && this.options.isDisabled?.(item)) return false;
    if (!open) {
      this.apply(item, false);
      if (this.active === item) this.active = null;
      return false;
    }

    this.active = item;
    if (!this.options.single() || this.reconciling) {
      this.apply(item, true);
      return true;
    }

    this.reconciling = true;
    try {
      for (const candidate of this.options.items()) {
        if (candidate !== item && this.options.isOpen(candidate)) {
          this.options.setOpen(candidate, false);
        }
      }
      this.options.setOpen(item, true);
    } finally {
      this.reconciling = false;
    }
    return true;
  }

  /**
   * Enforces single mode: when several items are open, keeps the active one
   * (or the first open item) and closes the rest.
   */
  sync(): void {
    if (!this.options.single() || this.reconciling) return;
    const open = this.options.items().filter((item) => this.options.isOpen(item));
    if (open.length <= 1) {
      if (open[0]) this.active = open[0];
      return;
    }

    const keep = open.find((item) => item === this.active) ?? open[0];
    if (!keep) return;
    this.active = keep;
    this.closeOthers(keep);
  }

  /** Closes every open item except `keep`. */
  closeOthers(keep: T | null): void {
    if (this.reconciling) return;
    this.reconciling = true;
    try {
      for (const item of this.options.items()) {
        if (item !== keep && this.options.isOpen(item)) this.options.setOpen(item, false);
      }
    } finally {
      this.reconciling = false;
    }
  }

  /**
   * Moves focus between enabled items for Arrow/Home/End.
   *
   * Returns whether the key was handled. Callers decide when the event is a
   * disclosure navigation event, so nested groups do not steal each other.
   */
  handleKeydown(
    event: KeyboardEvent,
    current: T | null,
    orientation: DisclosureGroupOrientation = 'vertical',
  ): boolean {
    const keys =
      orientation === 'vertical'
        ? ['ArrowDown', 'ArrowUp', 'Home', 'End']
        : ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(event.key)) return false;

    const items = this.options.items().filter((item) => !this.options.isDisabled?.(item));
    if (items.length === 0 || !current) return false;
    const index = items.indexOf(current);
    if (index < 0) return false;

    const next =
      event.key === 'Home'
        ? items[0]
        : event.key === 'End'
          ? items[items.length - 1]
          : event.key === 'ArrowDown' || event.key === 'ArrowRight'
            ? items[(index + 1) % items.length]
            : items[(index - 1 + items.length) % items.length];
    if (!next) return false;

    event.preventDefault();
    this.options.focus?.(next);
    return true;
  }

  private apply(item: T, open: boolean): void {
    if (open && this.options.isDisabled?.(item)) return;
    this.options.setOpen(item, open);
  }
}
