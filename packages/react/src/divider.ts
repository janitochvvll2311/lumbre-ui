import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmDivider } from '@lumbre-ui/components/divider';

/** React wrapper for `<lm-divider>`. */
export const Divider = createComponent({
  react: React,
  tagName: 'lm-divider',
  elementClass: LmDivider,
  displayName: 'Divider',
});
