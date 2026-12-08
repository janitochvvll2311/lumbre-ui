import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmInput } from '@lumbre-ui/components/input';

/** React wrapper for `<lm-input>`. */
export const Input = createComponent({
  react: React,
  tagName: 'lm-input',
  elementClass: LmInput,
  displayName: 'Input',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
  },
});
