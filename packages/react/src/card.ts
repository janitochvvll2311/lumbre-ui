import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCard } from '@lumbre-ui/components/card';

/** React wrapper for `<lm-card>`. */
export const Card = createComponent({
  react: React,
  tagName: 'lm-card',
  elementClass: LmCard,
  displayName: 'Card',
});
