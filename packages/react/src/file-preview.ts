import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmFilePreview } from '@lumbre-ui/components/file-preview';

/** React wrapper for `<lm-file-preview>`. */
export const FilePreview = createComponent({
  react: React,
  tagName: 'lm-file-preview',
  elementClass: LmFilePreview,
  displayName: 'FilePreview',
});
