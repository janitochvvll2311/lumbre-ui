import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmDrawer } from '@lumbre-ui/components/drawer';

/** React wrapper for `<lm-drawer>`. */
export const Drawer = createComponent({
  react: React,
  tagName: 'lm-drawer',
  elementClass: LmDrawer,
  displayName: 'Drawer',
  events: {
    onLmOpen: 'lm-open',
    onLmBeforeClose: 'lm-before-close',
    onLmClose: 'lm-close',
  },
});
