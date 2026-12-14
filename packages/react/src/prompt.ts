import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmPrompt } from '@lumbre-ui/components/prompt';

/** React wrapper for `<lm-prompt>`. */
export const Prompt = createComponent({
  react: React,
  tagName: 'lm-prompt',
  elementClass: LmPrompt,
  displayName: 'Prompt',
  events: {
    onLmInput: 'lm-input',
    onLmSubmit: 'lm-submit',
    onLmDiagnostic: 'lm-diagnostic',
  },
});
