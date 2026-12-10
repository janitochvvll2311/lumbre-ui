/**
 * Shared lifecycles for core objects.
 *
 * The suffix of a class tells which contract it follows:
 * - `*Controller` implements Lit's `ReactiveController` and uses host hooks.
 * - `*State` is a pure state machine with no DOM and no listeners.
 * - `*Gesture` owns a transient user interaction and exposes `active`.
 * - `*Watcher` owns a subscription to an external source and exposes `destroy`.
 */

/** An object with an explicit teardown step. */
export interface Disposable {
  /** Releases listeners, observers and timers. */
  destroy(): void;
}

/** A transient interaction started and ended by the user. */
export interface Gesture extends Disposable {
  /** Whether the gesture is currently in progress. */
  readonly active: boolean;
}

/** A passive subscription to an external event or value source. */
export interface Watcher extends Disposable {
  /** Re-reads the watched source when it can change. */
  refresh?(): void;
}

/** A pure state machine with a readable value and no DOM dependencies. */
export interface State<T> {
  /** Current value exposed to the host. */
  readonly value: T;
}
