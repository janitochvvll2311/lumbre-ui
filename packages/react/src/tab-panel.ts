import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTabPanel } from '@lumbre-ui/components/tabs';

/** React wrapper for `<lm-tab-panel>`. */
export const TabPanel = createComponent({
  react: React,
  tagName: 'lm-tab-panel',
  elementClass: LmTabPanel,
  displayName: 'TabPanel',
});
