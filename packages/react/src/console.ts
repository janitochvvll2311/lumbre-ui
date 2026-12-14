import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmConsole } from '@lumbre-ui/components/console';

/** React wrapper for `<lm-console>`. */
export const Console = createComponent({
  react: React,
  tagName: 'lm-console',
  elementClass: LmConsole,
  displayName: 'Console',
  events: {
    onLmClear: 'lm-clear',
  },
});
