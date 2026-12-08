import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmRelativeTime } from '@lumbre-ui/components/relative-time';

/** React wrapper for `<lm-relative-time>`. */
export const RelativeTime = createComponent({
  react: React,
  tagName: 'lm-relative-time',
  elementClass: LmRelativeTime,
  displayName: 'RelativeTime',
});
