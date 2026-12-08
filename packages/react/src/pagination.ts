import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmPagination } from '@lumbre-ui/components/pagination';

/** React wrapper for `<lm-pagination>`. */
export const Pagination = createComponent({
  react: React,
  tagName: 'lm-pagination',
  elementClass: LmPagination,
  displayName: 'Pagination',
  events: {
    onLmChange: 'lm-change',
  },
});
