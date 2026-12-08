import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmButton } from '@lumbre-ui/components/button';

/** React wrapper for `<lm-button>`. */
export const Button = createComponent({
  react: React,
  tagName: 'lm-button',
  elementClass: LmButton,
  displayName: 'Button',
});
