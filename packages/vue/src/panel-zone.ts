import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/panel-zone';
import type { LmPanelZone } from '@lumbre-ui/components/panel-zone';

/** Vue wrapper for `<lm-panel-zone>`. */
export const PanelZone = defineComponent({
  name: 'PanelZone',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-panel-zone', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-panel-zone>`. */
export type PanelZoneElement = LmPanelZone;
