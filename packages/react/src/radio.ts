import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmRadio } from '@lumbre-ui/components/radio';

/** React wrapper for `<lm-radio>`. */
export const Radio = createComponent({
  react: React,
  tagName: 'lm-radio',
  elementClass: LmRadio,
  displayName: 'Radio',
});
