import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmColorPicker } from '@lumbre-ui/components/color-picker';

/** React wrapper for `<lm-color-picker>`. */
export const ColorPicker = createComponent({
  react: React,
  tagName: 'lm-color-picker',
  elementClass: LmColorPicker,
  displayName: 'ColorPicker',
  events: {
    onLmChange: 'lm-change',
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
