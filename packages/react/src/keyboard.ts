import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmKeyboard } from '@lumbre-ui/components/keyboard';

/** React wrapper for `<lm-keyboard>`. */
export const Keyboard = createComponent({
  react: React,
  tagName: 'lm-keyboard',
  elementClass: LmKeyboard,
  displayName: 'Keyboard',
  events: {
    onLmKeyInput: 'lm-key-input',
  },
});
