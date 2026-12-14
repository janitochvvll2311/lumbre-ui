import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmChart } from '@lumbre-ui/components/chart';

/** React wrapper for `<lm-chart>`. */
export const Chart = createComponent({
  react: React,
  tagName: 'lm-chart',
  elementClass: LmChart,
  displayName: 'Chart',
});
