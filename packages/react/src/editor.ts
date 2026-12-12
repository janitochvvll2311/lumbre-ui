import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmEditor } from '@lumbre-ui/components/editor';

/** React wrapper for `<lm-editor>`. */
export const Editor = createComponent({
  react: React,
  tagName: 'lm-editor',
  elementClass: LmEditor,
  displayName: 'Editor',
  events: {
    onLmSave: 'lm-save',
  },
});
