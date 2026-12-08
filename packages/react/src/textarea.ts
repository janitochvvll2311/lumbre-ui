import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTextarea } from '@lumbre-ui/components/textarea';

/** React wrapper for `<lm-textarea>`. */
export const Textarea = createComponent({
  react: React,
  tagName: 'lm-textarea',
  elementClass: LmTextarea,
  displayName: 'Textarea',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
  },
});
