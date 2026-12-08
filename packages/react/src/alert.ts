import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmAlert } from '@lumbre-ui/components/alert';

/** React wrapper for `<lm-alert>`. */
export const Alert = createComponent({
  react: React,
  tagName: 'lm-alert',
  elementClass: LmAlert,
  displayName: 'Alert',
  events: {
    onLmClose: 'lm-close',
  },
});
