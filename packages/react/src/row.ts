import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmRow } from '@lumbre-ui/components/row';

/** React wrapper for `<lm-row>`. */
export const Row = createComponent({
  react: React,
  tagName: 'lm-row',
  elementClass: LmRow,
  displayName: 'Row',
});
