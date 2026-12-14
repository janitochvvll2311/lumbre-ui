import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmRepl } from '@lumbre-ui/components/repl';

/** React wrapper for `<lm-repl>`. */
export const Repl = createComponent({
  react: React,
  tagName: 'lm-repl',
  elementClass: LmRepl,
  displayName: 'Repl',
  events: {
    onLmReplRun: 'lm-repl-run',
    onLmReplResult: 'lm-repl-result',
    onLmReplError: 'lm-repl-error',
  },
});
