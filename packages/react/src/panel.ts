import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmPanel } from '@lumbre-ui/components/panel';

/** React wrapper for `<lm-panel>`. */
export const Panel = createComponent({
  react: React,
  tagName: 'lm-panel',
  elementClass: LmPanel,
  displayName: 'Panel',
  events: {
    onLmPanelClose: 'lm-panel-close',
    onLmPanelDetach: 'lm-panel-detach',
    onLmPanelCollapseRequest: 'lm-panel-collapse-request',
    onLmPanelResizeLimit: 'lm-panel-resize-limit',
  },
});
