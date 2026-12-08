import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmIcon } from '@lumbre-ui/components/icon';

/** React wrapper for `<lm-icon>`. */
export const Icon = createComponent({
  react: React,
  tagName: 'lm-icon',
  elementClass: LmIcon,
  displayName: 'Icon',
});
