import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTabs } from '@lumbre-ui/components/tabs';

/** React wrapper for `<lm-tabs>`. */
export const Tabs = createComponent({
  react: React,
  tagName: 'lm-tabs',
  elementClass: LmTabs,
  displayName: 'Tabs',
  events: {
    onLmChange: 'lm-change',
    onLmReorder: 'lm-reorder',
  },
});
