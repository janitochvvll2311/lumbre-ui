import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTable } from '@lumbre-ui/components/table';

/** React wrapper for `<lm-table>`. */
export const Table = createComponent({
  react: React,
  tagName: 'lm-table',
  elementClass: LmTable,
  displayName: 'Table',
  events: {
    onLmSort: 'lm-sort',
  },
});
