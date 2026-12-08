import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmGrid } from '@lumbre-ui/components/grid';

/** React wrapper for `<lm-grid>`. */
export const Grid = createComponent({
  react: React,
  tagName: 'lm-grid',
  elementClass: LmGrid,
  displayName: 'Grid',
});
