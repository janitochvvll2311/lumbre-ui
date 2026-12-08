import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmPageGrid } from '@lumbre-ui/components/page-grid';

/** React wrapper for `<lm-page-grid>`. */
export const PageGrid = createComponent({
  react: React,
  tagName: 'lm-page-grid',
  elementClass: LmPageGrid,
  displayName: 'PageGrid',
});
