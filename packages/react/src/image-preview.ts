import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmImagePreview } from '@lumbre-ui/components/image-preview';

/** React wrapper for `<lm-image-preview>`. */
export const ImagePreview = createComponent({
  react: React,
  tagName: 'lm-image-preview',
  elementClass: LmImagePreview,
  displayName: 'ImagePreview',
});
