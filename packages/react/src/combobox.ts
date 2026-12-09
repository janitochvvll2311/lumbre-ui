import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCombobox } from '@lumbre-ui/components/combobox';

/** React wrapper for `<lm-combobox>`. */
export const Combobox = createComponent({
  react: React,
  tagName: 'lm-combobox',
  elementClass: LmCombobox,
  displayName: 'Combobox',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
