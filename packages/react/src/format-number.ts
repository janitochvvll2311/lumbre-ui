import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmFormatNumber } from '@lumbre-ui/components/format-number';

/** React wrapper for `<lm-format-number>`. */
export const FormatNumber = createComponent({
  react: React,
  tagName: 'lm-format-number',
  elementClass: LmFormatNumber,
  displayName: 'FormatNumber',
});
