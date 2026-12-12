import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCode } from '@lumbre-ui/components/code';

/** React wrapper for `<lm-code>`. */
export const Code = createComponent({
  react: React,
  tagName: 'lm-code',
  elementClass: LmCode,
  displayName: 'Code',
  events: {
    onLmCopy: 'lm-copy',
    onLmCopyError: 'lm-copy-error',
  },
});
