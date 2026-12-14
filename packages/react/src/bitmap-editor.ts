import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmBitmapEditor } from '@lumbre-ui/components/bitmap-editor';

/** React wrapper for `<lm-bitmap-editor>`. */
export const BitmapEditor = createComponent({
  react: React,
  tagName: 'lm-bitmap-editor',
  elementClass: LmBitmapEditor,
  displayName: 'BitmapEditor',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
    onLmLoad: 'lm-load',
    onLmSave: 'lm-save',
  },
});
