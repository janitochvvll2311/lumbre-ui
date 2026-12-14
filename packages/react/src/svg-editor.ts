import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmSvgEditor } from '@lumbre-ui/components/svg-editor';

/** React wrapper for `<lm-svg-editor>`. */
export const SvgEditor = createComponent({
  react: React,
  tagName: 'lm-svg-editor',
  elementClass: LmSvgEditor,
  displayName: 'SvgEditor',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
    onLmSave: 'lm-save',
  },
});
