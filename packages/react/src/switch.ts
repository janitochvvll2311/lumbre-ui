import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmSwitch } from '@lumbre-ui/components/switch';

/** React wrapper for `<lm-switch>`. */
export const Switch = createComponent({
  react: React,
  tagName: 'lm-switch',
  elementClass: LmSwitch,
  displayName: 'Switch',
  events: {
    onLmChange: 'lm-change',
  },
});
