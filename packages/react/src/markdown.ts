import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmMarkdown } from '@lumbre-ui/components/markdown';

/** React wrapper for `<lm-markdown>`. */
export const Markdown = createComponent({
  react: React,
  tagName: 'lm-markdown',
  elementClass: LmMarkdown,
  displayName: 'Markdown',
  events: {
    onLmError: 'lm-error',
  },
});
