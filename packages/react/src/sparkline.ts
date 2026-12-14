import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmSparkline } from '@lumbre-ui/components/sparkline';

/** React wrapper for `<lm-sparkline>`. */
export const Sparkline = createComponent({
  react: React,
  tagName: 'lm-sparkline',
  elementClass: LmSparkline,
  displayName: 'Sparkline',
});
