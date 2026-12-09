import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTimeList } from '@lumbre-ui/components/time-list';

/** React wrapper for `<lm-time-list>`. */
export const TimeList = createComponent({
  react: React,
  tagName: 'lm-time-list',
  elementClass: LmTimeList,
  displayName: 'TimeList',
  events: {
    onLmChange: 'lm-change',
    onLmConfirm: 'lm-confirm',
  },
});
