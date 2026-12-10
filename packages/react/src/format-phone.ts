import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmFormatPhone } from '@lumbre-ui/components/format-phone';

/** React wrapper for `<lm-format-phone>`. */
export const FormatPhone = createComponent({
  react: React,
  tagName: 'lm-format-phone',
  elementClass: LmFormatPhone,
  displayName: 'FormatPhone',
});
