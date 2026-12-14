import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmVectorEditor } from '@lumbre-ui/components/vector-editor';

/** React wrapper for `<lm-vector-editor>`. */
export const VectorEditor = createComponent({
  react: React,
  tagName: 'lm-vector-editor',
  elementClass: LmVectorEditor,
  displayName: 'VectorEditor',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
    onLmSave: 'lm-save',
    onLmLoad: 'lm-load',
    onLmSelectionChange: 'lm-selection-change',
  },
});
