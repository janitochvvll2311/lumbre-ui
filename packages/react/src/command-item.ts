import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCommandItem } from '@lumbre-ui/components/command-palette';

/** React wrapper for `<lm-command-item>`. */
export const CommandItem = createComponent({
  react: React,
  tagName: 'lm-command-item',
  elementClass: LmCommandItem,
  displayName: 'CommandItem',
});
