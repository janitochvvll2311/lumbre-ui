import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmTooltip } from '@lumbre-ui/components/tooltip';

/** React wrapper for `<lm-tooltip>`. */
export const Tooltip = createComponent({
  react: React,
  tagName: 'lm-tooltip',
  elementClass: LmTooltip,
  displayName: 'Tooltip',
});
