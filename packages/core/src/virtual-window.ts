import type { Watcher } from './behavior.js';

export interface VirtualWindowOptions {
  /** Total number of virtual items. */
  count: () => number;
  /** Fixed row height, including the gap between rows. */
  rowHeight: () => number;
  /** Maximum number of rendered rows. Defaults to `32`. */
  windowSize?: number;
  /** Resolves the scrolling element, which may live in another shadow root. */
  scrollElement: () => HTMLElement | null;
  /** Called when the rendered window or scroll element changes. */
  onChange?: () => void;
}

/**
 * Fixed-row-height windowing for long lists.
 *
 * The controller owns the rendered window, scroll listener, row alignment and
 * `scrollToIndex()`. It does not render anything: the host renders the range
 * returned by `start`/`end` and sizes its track with `trackSize()`.
 */
export class VirtualWindowWatcher implements Watcher {
  private readonly options: VirtualWindowOptions;
  private readonly windowSize: number;
  private scroll: HTMLElement | null = null;
  private start = 0;
  private destroyed = false;

  constructor(options: VirtualWindowOptions) {
    this.options = options;
    this.windowSize = Math.max(1, options.windowSize ?? 32);
    this.refresh();
  }

  /** First rendered index. */
  get startIndex(): number {
    return this.clampStart(this.start);
  }

  /** Exclusive end index. */
  get endIndex(): number {
    return Math.min(this.options.count(), this.startIndex + this.windowSize);
  }

  /** Last valid window start. */
  get maxStart(): number {
    return Math.max(0, this.options.count() - this.windowSize);
  }

  /** Total track height for the full virtual list. */
  get trackSize(): number {
    return this.options.count() * this.options.rowHeight();
  }

  /** Rendered window size. */
  get size(): number {
    return this.windowSize;
  }

  /** Re-reads the scroll element and attaches the listener when it changes. */
  refresh(): void {
    if (this.destroyed) return;
    const scroll = this.options.scrollElement();
    if (scroll === this.scroll) return;

    this.scroll?.removeEventListener('scroll', this.handleScroll);
    this.scroll = scroll;
    this.scroll?.addEventListener('scroll', this.handleScroll, { passive: true });
  }

  /** Centers the window around an index without scrolling or notifying. */
  alignTo(index: number): void {
    this.start = this.clampStart(index - Math.floor(this.windowSize / 2));
  }

  /** Scrolls the viewport so the index is centered. */
  scrollToIndex(index: number): void {
    this.refresh();
    const scroll = this.scroll;
    if (!scroll) return;
    const count = this.options.count();
    if (count === 0) return;
    const rowHeight = this.options.rowHeight();
    const bounded = Math.max(0, Math.min(index, count - 1));
    const top = bounded * rowHeight - scroll.clientHeight / 2 + rowHeight / 2;
    scroll.scrollTop = Math.max(0, top);
  }

  /** Scrolls to the first matching index, or does nothing. */
  scrollToStart(): void {
    this.scrollToIndex(0);
  }

  destroy(): void {
    this.destroyed = true;
    this.scroll?.removeEventListener('scroll', this.handleScroll);
    this.scroll = null;
  }

  private clampStart(start: number): number {
    return Math.max(0, Math.min(start, this.maxStart));
  }

  private readonly handleScroll = (): void => {
    if (!this.scroll) return;
    const rowHeight = this.options.rowHeight();
    if (rowHeight <= 0) return;
    const first = Math.floor(this.scroll.scrollTop / rowHeight);
    const next = this.clampStart(first - Math.min(4, Math.floor(this.windowSize / 4)));
    if (next === this.start) return;
    this.start = next;
    this.options.onChange?.();
  };
}
