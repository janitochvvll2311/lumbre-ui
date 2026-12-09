import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmDetails } from '@lumbre-ui/components/details';

/** React wrapper for `<lm-details>`. */
export const Details = createComponent({
  react: React,
  tagName: 'lm-details',
  elementClass: LmDetails,
  displayName: 'Details',
  events: {
    onLmToggle: 'lm-toggle',
  },
});
