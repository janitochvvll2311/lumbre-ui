import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { prefersReducedMotion } from './media.js';

export interface DisclosureAnimationOptions {
  /** Duration in milliseconds. Defaults to 120. */
  duration?: number;
  /** CSS easing for the height animation. */
  easing?: string;
  /** Runs when the animation finishes or is skipped. */
  onFinish?: () => void;
}

/**
 * Animates a disclosure content element between two heights.
 *
 * The animation owns only the inline `height`/`overflow` used during the
 * transition. Callers decide the native `<details>` state and can run several
 * animations concurrently for independent disclosures.
 */
export function animateDisclosureHeight(
  element: HTMLElement,
  from: number,
  to: number,
  options: DisclosureAnimationOptions = {},
): Animation | null {
  const duration = options.duration ?? 120;
  const finish = (): void => {
    element.style.removeProperty('height');
    element.style.removeProperty('overflow');
    options.onFinish?.();
  };

  if (duration <= 0 || prefersReducedMotion()) {
    finish();
    return null;
  }

  element.style.overflow = 'hidden';
  element.style.height = `${from}px`;
  const animation = element.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration,
    easing: options.easing ?? 'ease',
    fill: 'none',
  });
  animation.finished.then(finish).catch(() => undefined);
  return animation;
}

export interface DisclosureControllerOptions {
  /** Reactive host that owns the disclosure and its computed styles. */
  host: ReactiveControllerHost & HTMLElement;
  /** Current logical open state. */
  open: () => boolean;
  /** Content element whose height is animated. */
  panel: () => HTMLElement | null;
  /** CSS custom property used for the duration. Defaults to `--lm-details-duration`. */
  durationProperty?: string;
  /** CSS custom property used for the easing. Defaults to `--lm-details-easing`. */
  easingProperty?: string;
  /** Fallback duration in milliseconds. Defaults to 120. */
  duration?: number;
  /** Fallback easing. Defaults to `ease`. */
  easing?: string;
}

/**
 * Owns the open/close height animation of a disclosure.
 *
 * The controller keeps `displayedOpen` in sync with the host before render:
 * it opens immediately and closes after the exit animation finishes. Several
 * controllers can animate at once, so a group does not need to coordinate the
 * heights of its items.
 *
 * The host keeps ownership of the native element, ARIA and events. The
 * controller only reads `open()` and animates `panel()`.
 */
export class DisclosureController implements ReactiveController {
  private readonly options: DisclosureControllerOptions;
  private displayed = false;
  private initialized = false;
  private lastOpen = false;
  private pending = false;
  private animation: Animation | null = null;

  constructor(options: DisclosureControllerOptions) {
    this.options = options;
    options.host.addController(this);
  }

  /** Whether the content should currently render expanded. */
  get displayedOpen(): boolean {
    return this.displayed;
  }

  hostUpdate(): void {
    const open = this.options.open();
    if (!this.initialized) {
      this.displayed = open;
      this.lastOpen = open;
      return;
    }
    if (open !== this.lastOpen) this.pending = true;
    if (open && !this.displayed) this.displayed = true;
  }

  hostUpdated(): void {
    if (!this.initialized) {
      this.initialized = true;
      this.lastOpen = this.options.open();
      return;
    }
    if (!this.pending) return;
    this.pending = false;
    const open = this.options.open();
    this.lastOpen = open;
    this.animate(open);
  }

  hostDisconnected(): void {
    this.cancel();
  }

  /** Cancels the in-flight animation without changing `displayedOpen`. */
  cancel(): void {
    this.animation?.cancel();
    this.animation = null;
  }

  private animate(open: boolean): void {
    const panel = this.options.panel();
    if (!panel) return;

    this.cancel();
    panel.style.removeProperty('height');
    panel.style.removeProperty('overflow');

    const styles = getComputedStyle(this.options.host);
    const duration = parseDuration(
      styles.getPropertyValue(this.options.durationProperty ?? '--lm-details-duration'),
      this.options.duration ?? 120,
    );
    const easing =
      styles.getPropertyValue(this.options.easingProperty ?? '--lm-details-easing').trim() ||
      this.options.easing ||
      'ease';

    if (open) {
      this.animation = animateDisclosureHeight(panel, 0, panel.scrollHeight, { duration, easing });
      return;
    }

    this.animation = animateDisclosureHeight(panel, panel.getBoundingClientRect().height, 0, {
      duration,
      easing,
      onFinish: () => {
        this.displayed = false;
        this.options.host.requestUpdate();
      },
    });
  }
}

/** Parses a CSS duration such as `120ms` or `0.2s`. */
export function parseDuration(value: string, fallback: number): number {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const amount = Number.parseFloat(trimmed);
  if (!Number.isFinite(amount)) return fallback;
  return trimmed.endsWith('s') && !trimmed.endsWith('ms') ? amount * 1000 : amount;
}
