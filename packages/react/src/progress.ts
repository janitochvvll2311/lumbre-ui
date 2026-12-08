import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmProgress } from '@lumbre-ui/components/progress';

/** React wrapper for `<lm-progress>`. */
export const Progress = createComponent({
  react: React,
  tagName: 'lm-progress',
  elementClass: LmProgress,
  displayName: 'Progress',
});
