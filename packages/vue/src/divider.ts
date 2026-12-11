import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/divider';
import type { LmDivider } from '@lumbre-ui/components/divider';

/** Vue wrapper for `<lm-divider>`. */
export const Divider = defineComponent({
  name: 'Divider',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-divider', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-divider>`. */
export type DividerElement = LmDivider;
