import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmOption } from '@lumbre-ui/components/option';

/** React wrapper for `<lm-option>`. */
export const Option = createComponent({
  react: React,
  tagName: 'lm-option',
  elementClass: LmOption,
  displayName: 'Option',
});
