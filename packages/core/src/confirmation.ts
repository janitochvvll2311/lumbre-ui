import { css, html, type TemplateResult } from 'lit';
import type { State } from './behavior.js';
import { msg } from './i18n.js';

/** Confirmation policy shared by all pickers. */
export type PickerConfirmation = 'auto' | 'always' | 'never';

/** Effective overlay presentation used to resolve `auto`. */
export type PickerPresentation = 'popover' | 'sheet';

/**
 * Resolves the confirmation policy for a presentation. `auto` requires
 * confirmation on sheets (mobile by default) and commits immediately on
 * popovers (desktop by default).
 */
export function requiresConfirmation(
  mode: PickerConfirmation,
  presentation: PickerPresentation,
): boolean {
  if (mode === 'always') return true;
  if (mode === 'never') return false;
  return presentation === 'sheet';
}

export interface ConfirmationStateOptions<T> {
  /** Current confirmation policy. */
  mode: () => PickerConfirmation;
  /** Effective overlay presentation. */
  presentation: () => PickerPresentation;
  /** Reads the committed form value. */
  read: () => T;
  /** Applies a value. `emitChange` is false when restoring a cancelled draft. */
  write: (value: T, emitChange: boolean) => void;
  /** Compares two values when committing a draft. Defaults to `Object.is`. */
  equals?: (a: T, b: T) => boolean;
}

/**
 * Keeps an uncommitted draft while a picker overlay is open. When confirmation
 * is not required, every update is written through immediately.
 */
export class ConfirmationState<T> implements State<T> {
  private snapshot!: T;
  private draft!: T;
  private active = false;

  constructor(private readonly options: ConfirmationStateOptions<T>) {}

  /** Whether the open picker needs a confirmation step. */
  get requiresConfirmation(): boolean {
    return requiresConfirmation(this.options.mode(), this.options.presentation());
  }

  /** Whether a draft is currently being edited. */
  get isActive(): boolean {
    return this.active;
  }

  /** The value the overlay should display. */
  get value(): T {
    return this.active ? this.draft : this.options.read();
  }

  /** Snapshots the committed value when the overlay opens. */
  open(): void {
    this.active = this.requiresConfirmation;
    this.snapshot = this.options.read();
    this.draft = this.snapshot;
  }

  /** Applies an edit, either to the draft or straight to the form value. */
  update(value: T): void {
    if (!this.active) {
      this.options.write(value, true);
      return;
    }
    this.draft = value;
  }

  /** Commits the draft and emits `lm-change` when it differs from the snapshot. */
  confirm(): void {
    if (!this.active) return;
    const equals = this.options.equals ?? Object.is;
    const changed = !equals(this.draft, this.snapshot);
    this.active = false;
    this.options.write(this.draft, changed);
  }

  /** Restores the value from before the overlay opened, without emitting. */
  cancel(): void {
    if (!this.active) return;
    this.active = false;
    this.options.write(this.snapshot, false);
  }

  /** Discards the draft without changing the form value. Used on reset. */
  reset(): void {
    this.active = false;
  }
}

/** Footer with localized Cancel and Done actions for confirming pickers. */
export function renderPickerFooter(onCancel: () => void, onConfirm: () => void): TemplateResult {
  return html`
    <div part="footer" class="footer">
      <button part="cancel" class="cancel" type="button" @click=${onCancel}>
        ${msg('Cancel', { id: 'picker.cancel' })}
      </button>
      <button part="done" class="done" type="button" @click=${onConfirm}>
        ${msg('Done', { id: 'picker.done' })}
      </button>
    </div>
  `;
}

/** Shared footer styles for confirming pickers. */
export const pickerFooterStyles = css`
  .footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--lm-space-2, 0.5rem);
    padding-block-start: var(--lm-space-1, 0.25rem);
    border-block-start: 1px solid var(--lm-color-border, #dfe3ea);
    margin-block-start: var(--lm-space-1, 0.25rem);
  }

  .cancel,
  .done {
    min-block-size: max(var(--lm-touch-target, 0px), 2rem);
    padding-inline: var(--lm-space-3, 0.75rem);
    border: 0;
    border-radius: var(--lm-radius-sm, 0.375rem);
    background: transparent;
    color: light-dark(#2a3f9e, #b9c6ff);
    font-family: var(--lm-font-sans, ui-sans-serif, system-ui, sans-serif);
    font-size: var(--lm-text-sm-size, 0.8125rem);
    font-weight: var(--lm-weight-semibold, 600);
    cursor: pointer;
  }

  .cancel:hover,
  .done:hover {
    background: light-dark(#eceff4, #283042);
  }

  .cancel:focus-visible,
  .done:focus-visible {
    outline: 2px solid var(--lm-color-focus, #4666e0);
    outline-offset: 2px;
  }
`;
