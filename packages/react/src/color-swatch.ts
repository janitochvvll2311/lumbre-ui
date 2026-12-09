import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmColorSwatch } from '@lumbre-ui/components/color-swatch';

/** React wrapper for `<lm-color-swatch>`. */
export const ColorSwatch = createComponent({
  react: React,
  tagName: 'lm-color-swatch',
  elementClass: LmColorSwatch,
  displayName: 'ColorSwatch',
});
