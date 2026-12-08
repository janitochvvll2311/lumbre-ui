import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmDialog } from '@lumbre-ui/components/dialog';

/** React wrapper for `<lm-dialog>`. */
export const Dialog = createComponent({
  react: React,
  tagName: 'lm-dialog',
  elementClass: LmDialog,
  displayName: 'Dialog',
  events: {
    onLmOpen: 'lm-open',
    onLmBeforeClose: 'lm-before-close',
    onLmClose: 'lm-close',
  },
});
