import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCommandPalette } from '@lumbre-ui/components/command-palette';

/** React wrapper for `<lm-command-palette>`. */
export const CommandPalette = createComponent({
  react: React,
  tagName: 'lm-command-palette',
  elementClass: LmCommandPalette,
  displayName: 'CommandPalette',
  events: {
    onLmOpen: 'lm-open',
    onLmSelect: 'lm-select',
    onLmClose: 'lm-close',
  },
});
