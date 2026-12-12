import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmPanelZone } from '@lumbre-ui/components/panel-zone';

/** React wrapper for `<lm-panel-zone>`. */
export const PanelZone = createComponent({
  react: React,
  tagName: 'lm-panel-zone',
  elementClass: LmPanelZone,
  displayName: 'PanelZone',
  events: {
    onLmZoneSelect: 'lm-zone-select',
    onLmZoneCollapseRequest: 'lm-zone-collapse-request',
    onLmZoneCollapse: 'lm-zone-collapse',
    onLmPanelClose: 'lm-panel-close',
    onLmPanelResize: 'lm-panel-resize',
    onLmPanelResizeLimit: 'lm-panel-resize-limit',
    onLmPanelReorder: 'lm-panel-reorder',
  },
});
