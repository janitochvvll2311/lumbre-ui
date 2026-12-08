import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmSelect } from '@lumbre-ui/components/select';

/** React wrapper for `<lm-select>`. */
export const Select = createComponent({
  react: React,
  tagName: 'lm-select',
  elementClass: LmSelect,
  displayName: 'Select',
  events: {
    onLmChange: 'lm-change',
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
