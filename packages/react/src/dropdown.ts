import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmDropdown } from '@lumbre-ui/components/dropdown';

/** React wrapper for `<lm-dropdown>`. */
export const Dropdown = createComponent({
  react: React,
  tagName: 'lm-dropdown',
  elementClass: LmDropdown,
  displayName: 'Dropdown',
  events: {
    onLmChange: 'lm-change',
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
