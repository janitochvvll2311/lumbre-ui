import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmFileIcon } from '@lumbre-ui/components/file-icon';

/** React wrapper for `<lm-file-icon>`. */
export const FileIcon = createComponent({
  react: React,
  tagName: 'lm-file-icon',
  elementClass: LmFileIcon,
  displayName: 'FileIcon',
});
