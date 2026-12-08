import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTab } from '@lumbre-ui/components/tabs';

/** React wrapper for `<lm-tab>`. */
export const Tab = createComponent({
  react: React,
  tagName: 'lm-tab',
  elementClass: LmTab,
  displayName: 'Tab',
  events: {
    onLmClose: 'lm-close',
  },
});
