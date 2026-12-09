import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTimeZonePicker } from '@lumbre-ui/components/timezone-picker';

/** React wrapper for `<lm-timezone-picker>`. */
export const TimeZonePicker = createComponent({
  react: React,
  tagName: 'lm-timezone-picker',
  elementClass: LmTimeZonePicker,
  displayName: 'TimeZonePicker',
  events: {
    onLmChange: 'lm-change',
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
