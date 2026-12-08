import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmFormatBytes } from '@lumbre-ui/components/format-bytes';

/** React wrapper for `<lm-format-bytes>`. */
export const FormatBytes = createComponent({
  react: React,
  tagName: 'lm-format-bytes',
  elementClass: LmFormatBytes,
  displayName: 'FormatBytes',
});
