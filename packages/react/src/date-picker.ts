import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmDatePicker } from '@lumbre-ui/components/date-picker';

/** React wrapper for `<lm-date-picker>`. */
export const DatePicker = createComponent({
  react: React,
  tagName: 'lm-date-picker',
  elementClass: LmDatePicker,
  displayName: 'DatePicker',
  events: {
    onLmChange: 'lm-change',
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
