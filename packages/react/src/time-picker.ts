import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTimePicker } from '@lumbre-ui/components/time-picker';

/** React wrapper for `<lm-time-picker>`. */
export const TimePicker = createComponent({
  react: React,
  tagName: 'lm-time-picker',
  elementClass: LmTimePicker,
  displayName: 'TimePicker',
  events: {
    onLmChange: 'lm-change',
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
