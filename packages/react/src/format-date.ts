import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmFormatDate } from '@lumbre-ui/components/format-date';

/** React wrapper for `<lm-format-date>`. */
export const FormatDate = createComponent({
  react: React,
  tagName: 'lm-format-date',
  elementClass: LmFormatDate,
  displayName: 'FormatDate',
});
