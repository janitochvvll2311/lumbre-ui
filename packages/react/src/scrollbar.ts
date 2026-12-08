import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmScrollbar } from '@lumbre-ui/components/scrollbar';

/** React wrapper for `<lm-scrollbar>`. */
export const Scrollbar = createComponent({
  react: React,
  tagName: 'lm-scrollbar',
  elementClass: LmScrollbar,
  displayName: 'Scrollbar',
});
