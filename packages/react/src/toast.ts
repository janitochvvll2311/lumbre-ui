import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmToast } from '@lumbre-ui/components/toast';

/** React wrapper for `<lm-toast>`. */
export const Toast = createComponent({
  react: React,
  tagName: 'lm-toast',
  elementClass: LmToast,
  displayName: 'Toast',
  events: {
    onLmClose: 'lm-close',
  },
});
