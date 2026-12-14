import { html, nothing } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { keyboardKeyStyles } from './keyboard-key.styles.js';

/** Detail of `lm-key-press`. */
export interface KeyboardKeyPressDetail {
  /** Value emitted by the key. */
  value: string;
  /** New pressed state for toggle keys. */
  pressed?: boolean;
}

/**
 * One key of an `lm-keyboard`.
 *
 * Keys are buttons: click, Enter or Space activate them and emit
 * `lm-key-press`. Toggle keys flip `pressed` and report it in the detail.
 *
 * @summary Button-shaped key for `lm-keyboard`.
 *
 * @customElement lm-keyboard-key
 *
 * @part base - Button surface.
 * @part label - Visible key label.
 *
 * @fires lm-key-press - Emitted when the key is activated. Detail:
 * `{ value, pressed? }`.
 */
export class LmKeyboardKey extends LumbreElement {
  static styles = keyboardKeyStyles;

  static properties = {
    value: { type: String },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    toggle: { type: Boolean, reflect: true },
    pressed: { type: Boolean, reflect: true },
    tabIndex: { type: Number, reflect: true, attribute: 'tabindex' },
  };

  /** Value emitted by the key. */
  declare value: string;
  /** Visible label; defaults to `value`, with a localized name for space. */
  declare label: string;
  /** Disables activation and focus. */
  declare disabled: boolean;
  /** Turns the key into a toggle button that flips `pressed`. */
  declare toggle: boolean;
  /** Current toggle state. */
  declare pressed: boolean;
  /** Tab stop managed by the parent keyboard. */
  declare tabIndex: number;

  constructor() {
    super();
    this.value = '';
    this.label = '';
    this.disabled = false;
    this.toggle = false;
    this.pressed = false;
    this.tabIndex = -1;
  }

  /** The inner button. */
  get button(): HTMLButtonElement | null {
    return this.renderRoot.querySelector<HTMLButtonElement>('button');
  }

  /** Moves focus to the inner button. */
  override focus(options?: FocusOptions): void {
    this.button?.focus(options);
  }

  private get text(): string {
    if (this.label) return this.label;
    if (this.value === ' ') return msg('Space', { id: 'keyboard.space' });
    return this.value;
  }

  private readonly activate = (): void => {
    if (this.disabled) return;
    const detail: KeyboardKeyPressDetail = { value: this.value };
    if (this.toggle) {
      this.pressed = !this.pressed;
      detail.pressed = this.pressed;
    }
    this.emit('lm-key-press', detail);
  };

  protected render() {
    return html`<button
      part="base"
      class="key"
      type="button"
      tabindex=${this.tabIndex}
      ?disabled=${this.disabled}
      aria-pressed=${this.toggle ? String(this.pressed) : nothing}
      aria-label=${this.text || nothing}
      @click=${this.activate}
    >
      <span part="label" class="label">${this.text}</span>
    </button>`;
  }
}

defineElement('lm-keyboard-key', LmKeyboardKey);

declare global {
  interface HTMLElementTagNameMap {
    'lm-keyboard-key': LmKeyboardKey;
  }
}
