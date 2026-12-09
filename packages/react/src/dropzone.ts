import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmDropzone } from '@lumbre-ui/components/dropzone';

/** React wrapper for `<lm-dropzone>`. */
export const Dropzone = createComponent({
  react: React,
  tagName: 'lm-dropzone',
  elementClass: LmDropzone,
  displayName: 'Dropzone',
  events: {
    onLmDragEnter: 'lm-drag-enter',
    onLmDragLeave: 'lm-drag-leave',
    onLmDrop: 'lm-drop',
  },
});
