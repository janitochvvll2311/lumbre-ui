import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTimeZoneList } from '@lumbre-ui/components/timezone-list';

/** React wrapper for `<lm-timezone-list>`. */
export const TimeZoneList = createComponent({
  react: React,
  tagName: 'lm-timezone-list',
  elementClass: LmTimeZoneList,
  displayName: 'TimeZoneList',
  events: {
    onLmChange: 'lm-change',
  },
});
