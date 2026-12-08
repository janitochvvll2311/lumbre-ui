import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmStack } from '@lumbre-ui/components/stack';

/** React wrapper for `<lm-stack>`. */
export const Stack = createComponent({
  react: React,
  tagName: 'lm-stack',
  elementClass: LmStack,
  displayName: 'Stack',
});
