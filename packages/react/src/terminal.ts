import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTerminal } from '@lumbre-ui/components/terminal';

/** React wrapper for `<lm-terminal>`. */
export const Terminal = createComponent({
  react: React,
  tagName: 'lm-terminal',
  elementClass: LmTerminal,
  displayName: 'Terminal',
  events: {
    onLmTerminalReady: 'lm-terminal-ready',
    onLmTerminalError: 'lm-terminal-error',
    onLmTerminalTruncate: 'lm-terminal-truncate',
  },
});
