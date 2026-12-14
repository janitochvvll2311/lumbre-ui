import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCodeEditor } from '@lumbre-ui/components/code-editor';

/** React wrapper for `<lm-code-editor>`. */
export const CodeEditor = createComponent({
  react: React,
  tagName: 'lm-code-editor',
  elementClass: LmCodeEditor,
  displayName: 'CodeEditor',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
    onLmSave: 'lm-save',
    onLmSelectionChange: 'lm-selection-change',
    onLmCompletionInsert: 'lm-completion-insert',
    onLmDiagnostic: 'lm-diagnostic',
    onLmHistoryChange: 'lm-history-change',
    onLmEolChange: 'lm-eol-change',
    onLmIndentChange: 'lm-indent-change',
    onLmError: 'lm-error',
  },
});
