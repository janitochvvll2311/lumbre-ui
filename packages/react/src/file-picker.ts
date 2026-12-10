import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmFilePicker } from '@lumbre-ui/components/file-picker';

/** React wrapper for `<lm-file-picker>`. */
export const FilePicker = createComponent({
  react: React,
  tagName: 'lm-file-picker',
  elementClass: LmFilePicker,
  displayName: 'FilePicker',
  events: {
    onLmChange: 'lm-change',
    onLmReject: 'lm-reject',
  },
});
