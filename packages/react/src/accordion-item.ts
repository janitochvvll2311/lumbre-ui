import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmAccordionItem } from '@lumbre-ui/components/accordion';

/** React wrapper for `<lm-accordion-item>`. */
export const AccordionItem = createComponent({
  react: React,
  tagName: 'lm-accordion-item',
  elementClass: LmAccordionItem,
  displayName: 'AccordionItem',
  events: {
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
