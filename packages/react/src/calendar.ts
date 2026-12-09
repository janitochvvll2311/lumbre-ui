import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCalendar } from '@lumbre-ui/components/calendar';

/** React wrapper for `<lm-calendar>`. */
export const Calendar = createComponent({
  react: React,
  tagName: 'lm-calendar',
  elementClass: LmCalendar,
  displayName: 'Calendar',
  events: {
    onLmChange: 'lm-change',
  },
});
