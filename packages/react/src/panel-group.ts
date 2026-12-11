import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmPanelGroup } from '@lumbre-ui/components/panel-group';

/** React wrapper for `<lm-panel-group>`. */
export const PanelGroup = createComponent({
  react: React,
  tagName: 'lm-panel-group',
  elementClass: LmPanelGroup,
  displayName: 'PanelGroup',
  events: {
    onLmPanelResize: 'lm-panel-resize',
    onLmPanelResizeLimit: 'lm-panel-resize-limit',
    onLmPanelMove: 'lm-panel-move',
    onLmPanelReorder: 'lm-panel-reorder',
    onLmPanelSplit: 'lm-panel-split',
    onLmPanelDetach: 'lm-panel-detach',
  },
});
