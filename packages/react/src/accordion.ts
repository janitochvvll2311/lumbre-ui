import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmAccordion } from '@lumbre-ui/components/accordion';

/** React wrapper for `<lm-accordion>`. */
export const Accordion = createComponent({
  react: React,
  tagName: 'lm-accordion',
  elementClass: LmAccordion,
  displayName: 'Accordion',
});
