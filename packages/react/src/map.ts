import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmMap } from '@lumbre-ui/components/map';

/** React wrapper for `<lm-map>`. */
export const Map = createComponent({
  react: React,
  tagName: 'lm-map',
  elementClass: LmMap,
  displayName: 'Map',
  events: {
    onLmViewChange: 'lm-view-change',
    onLmError: 'lm-error',
    onLmReady: 'lm-ready',
    onLmMarkerClick: 'lm-marker-click',
  },
});
