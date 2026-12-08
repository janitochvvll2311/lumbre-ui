import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmForm } from '@lumbre-ui/components/form';

/** React wrapper for `<lm-form>`. */
export const Form = createComponent({
  react: React,
  tagName: 'lm-form',
  elementClass: LmForm,
  displayName: 'Form',
});
