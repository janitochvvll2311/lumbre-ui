import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/tabs';
import type { LmTab } from '@lumbre-ui/components/tabs';

/** Vue wrapper for `<lm-tab>`. */
export const Tab = defineComponent({
  name: 'Tab',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-tab', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-tab>`. */
export type TabElement = LmTab;
