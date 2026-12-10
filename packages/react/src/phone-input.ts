import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmPhoneInput } from '@lumbre-ui/components/phone-input';

/** React wrapper for `<lm-phone-input>`. */
export const PhoneInput = createComponent({
  react: React,
  tagName: 'lm-phone-input',
  elementClass: LmPhoneInput,
  displayName: 'PhoneInput',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
  },
});
