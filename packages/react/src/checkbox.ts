import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCheckbox } from '@lumbre-ui/components/checkbox';

/** React wrapper for `<lm-checkbox>`. */
export const Checkbox = createComponent({
  react: React,
  tagName: 'lm-checkbox',
  elementClass: LmCheckbox,
  displayName: 'Checkbox',
  events: {
    onLmChange: 'lm-change',
  },
});
