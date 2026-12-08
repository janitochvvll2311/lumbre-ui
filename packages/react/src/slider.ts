import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmSlider } from '@lumbre-ui/components/slider';

/** React wrapper for `<lm-slider>`. */
export const Slider = createComponent({
  react: React,
  tagName: 'lm-slider',
  elementClass: LmSlider,
  displayName: 'Slider',
  events: {
    onLmInput: 'lm-input',
    onLmChange: 'lm-change',
  },
});
