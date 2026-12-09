import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmDateRangePicker } from '@lumbre-ui/components/date-range-picker';

/** React wrapper for `<lm-date-range-picker>`. */
export const DateRangePicker = createComponent({
  react: React,
  tagName: 'lm-date-range-picker',
  elementClass: LmDateRangePicker,
  displayName: 'DateRangePicker',
  events: {
    onLmChange: 'lm-change',
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
