import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/tabs';
import type { LmTabs } from '@lumbre-ui/components/tabs';

/** Vue wrapper for `<lm-tabs>`. */
export const Tabs = defineComponent({
  name: 'Tabs',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-tabs', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-tabs>`. */
export type TabsElement = LmTabs;
