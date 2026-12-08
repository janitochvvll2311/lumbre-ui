import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmSpinner } from '@lumbre-ui/components/spinner';

/** React wrapper for `<lm-spinner>`. */
export const Spinner = createComponent({
  react: React,
  tagName: 'lm-spinner',
  elementClass: LmSpinner,
  displayName: 'Spinner',
});
