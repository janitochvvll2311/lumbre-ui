import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/panel';
import type { LmPanel } from '@lumbre-ui/components/panel';

/** Vue wrapper for `<lm-panel>`. */
export const Panel = defineComponent({
  name: 'Panel',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-panel', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-panel>`. */
export type PanelElement = LmPanel;
