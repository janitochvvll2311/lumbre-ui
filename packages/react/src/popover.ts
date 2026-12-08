import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmPopover } from '@lumbre-ui/components/popover';

/** React wrapper for `<lm-popover>`. */
export const Popover = createComponent({
  react: React,
  tagName: 'lm-popover',
  elementClass: LmPopover,
  displayName: 'Popover',
  events: {
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
