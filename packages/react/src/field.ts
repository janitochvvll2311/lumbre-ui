import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmField } from '@lumbre-ui/components/field';

/** React wrapper for `<lm-field>`. */
export const Field = createComponent({
  react: React,
  tagName: 'lm-field',
  elementClass: LmField,
  displayName: 'Field',
});
