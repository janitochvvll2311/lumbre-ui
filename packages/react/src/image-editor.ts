import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmImageEditor } from '@lumbre-ui/components/image-editor';

/** React wrapper for `<lm-image-editor>`. */
export const ImageEditor = createComponent({
  react: React,
  tagName: 'lm-image-editor',
  elementClass: LmImageEditor,
  displayName: 'ImageEditor',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
    onLmSave: 'lm-save',
  },
});
