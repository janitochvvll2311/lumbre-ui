import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmKeyboardKey } from '@lumbre-ui/components/keyboard';

/** React wrapper for `<lm-keyboard-key>`. */
export const KeyboardKey = createComponent({
  react: React,
  tagName: 'lm-keyboard-key',
  elementClass: LmKeyboardKey,
  displayName: 'KeyboardKey',
  events: {
    onLmKeyPress: 'lm-key-press',
  },
});
