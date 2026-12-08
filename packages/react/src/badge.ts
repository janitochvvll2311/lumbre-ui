import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmBadge } from '@lumbre-ui/components/badge';

/** React wrapper for `<lm-badge>`. */
export const Badge = createComponent({
  react: React,
  tagName: 'lm-badge',
  elementClass: LmBadge,
  displayName: 'Badge',
});
