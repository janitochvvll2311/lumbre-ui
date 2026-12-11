import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/panel-group';
import type { LmPanelGroup } from '@lumbre-ui/components/panel-group';

/** Vue wrapper for `<lm-panel-group>`. */
export const PanelGroup = defineComponent({
  name: 'PanelGroup',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-panel-group', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-panel-group>`. */
export type PanelGroupElement = LmPanelGroup;
