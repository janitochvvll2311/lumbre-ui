import { html, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { LmKeyboardKey, type KeyboardKeyPressDetail } from './keyboard-key.js';
import { keyboardStyles } from './keyboard.styles.js';

/** Detail of `lm-key-input`. */
export type KeyboardInputDetail = KeyboardKeyPressDetail;

/**
 * An interactive on-screen keyboard that coordinates `lm-keyboard-key`
 * children.
 *
 * Keys are declared in light DOM; the keyboard manages a single roving tab stop
 * and arrow, Home and End navigation, then re-emits key presses as one
 * `lm-key-input` event. Layout is left to the consumer with CSS.
 *
 * @summary Roving-focus container for interactive keys.
 *
 * @customElement lm-keyboard
 *
 * @part base - Keyboard surface.
 *
 * @fires lm-key-input - Emitted when a key is activated. Detail:
 * `{ value, pressed? }`.
 */
export class LmKeyboard extends LumbreElement {
  static styles = keyboardStyles;

  static properties = {
    label: { type: String },
  };

  /** Accessible name of the keyboard group. */
  declare label: string;

  private active: LmKeyboardKey | undefined;

  constructor() {
    super();
    this.label = '';
  }

  /** Enabled keys in DOM order. */
  get keys(): LmKeyboardKey[] {
    return [...this.querySelectorAll<LmKeyboardKey>('lm-keyboard-key')].filter(
      (key) => !key.disabled,
    );
  }

  /** Focuses the active key or the first enabled one. */
  override focus(options?: FocusOptions): void {
    const target = this.active ?? this.keys[0];
    target?.focus(options);
  }

  private syncTabStops(target = this.active): void {
    const keys = this.keys;
    if (keys.length === 0) return;
    const active = target && keys.includes(target) ? target : keys[0]!;
    for (const key of keys) key.tabIndex = key === active ? 0 : -1;
    this.active = active;
  }

  private readonly handleSlotChange = (): void => {
    this.syncTabStops();
  };

  private readonly handleKeyPress = (event: Event): void => {
    this.emit('lm-key-input', (event as CustomEvent<KeyboardKeyPressDetail>).detail);
  };

  private keyFrom(event: Event): LmKeyboardKey | undefined {
    return event
      .composedPath()
      .find((node): node is LmKeyboardKey => node instanceof LmKeyboardKey);
  }

  private readonly handleFocusIn = (event: FocusEvent): void => {
    const target = this.keyFrom(event);
    if (target) {
      this.active = target;
      this.syncTabStops(target);
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    const keys = this.keys;
    if (keys.length === 0) return;
    const current = keys.indexOf(this.keyFrom(event) ?? (document.activeElement as LmKeyboardKey));
    let next: number;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (current + 1) % keys.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (current - 1 + keys.length) % keys.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = keys.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const target = keys[next]!;
    this.syncTabStops(target);
    target.focus();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('lm-key-press', this.handleKeyPress);
    this.addEventListener('keydown', this.handleKeyDown);
    this.addEventListener('focusin', this.handleFocusIn);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('lm-key-press', this.handleKeyPress);
    this.removeEventListener('keydown', this.handleKeyDown);
    this.removeEventListener('focusin', this.handleFocusIn);
  }

  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    this.syncTabStops();
  }

  protected render() {
    return html`<div
      part="base"
      class="base"
      role="group"
      aria-label=${this.label || msg('Keyboard', { id: 'keyboard.label' })}
    >
      <slot @slotchange=${this.handleSlotChange}></slot>
    </div>`;
  }
}

defineElement('lm-keyboard', LmKeyboard);

declare global {
  interface HTMLElementTagNameMap {
    'lm-keyboard': LmKeyboard;
  }
}
