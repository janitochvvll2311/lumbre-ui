import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmFlag } from '@lumbre-ui/components/flag';

/** React wrapper for `<lm-flag>`. */
export const Flag = createComponent({
  react: React,
  tagName: 'lm-flag',
  elementClass: LmFlag,
  displayName: 'Flag',
});
