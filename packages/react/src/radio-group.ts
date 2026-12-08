import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmRadioGroup } from '@lumbre-ui/components/radio-group';

/** React wrapper for `<lm-radio-group>`. */
export const RadioGroup = createComponent({
  react: React,
  tagName: 'lm-radio-group',
  elementClass: LmRadioGroup,
  displayName: 'RadioGroup',
  events: {
    onLmChange: 'lm-change',
  },
});
