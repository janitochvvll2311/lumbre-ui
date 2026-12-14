// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/keyboard';
import type { LmKeyboard } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="keyboard">
      <h2>Keyboard</h2>
      <lm-keyboard id="keyboard-demo" label="Numeric keypad">
        <lm-keyboard-key value="1" label="1"></lm-keyboard-key>
        <lm-keyboard-key value="2" label="2"></lm-keyboard-key>
        <lm-keyboard-key value="3" label="3"></lm-keyboard-key>
        <lm-keyboard-key value="delete" label="Del"></lm-keyboard-key>
        <lm-keyboard-key value="shift" label="Shift" toggle></lm-keyboard-key>
        <lm-keyboard-key value="enter" label="Enter"></lm-keyboard-key>
      </lm-keyboard>
      <p id="keyboard-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const keyboardDemo = document.querySelector<LmKeyboard>('#keyboard-demo');
  const keyboardStatus = document.querySelector<HTMLElement>('#keyboard-status');

  keyboardDemo?.addEventListener('lm-key-input', (event) => {
    if (keyboardStatus) {
      const detail = (event as CustomEvent<{ value: string }>).detail;
      keyboardStatus.textContent = `Key: ${detail.value.length} characters`;
    }
  });
}
