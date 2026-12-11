import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/flag';
import type { LmFlag } from '@lumbre-ui/components/flag';

/** Vue wrapper for `<lm-flag>`. */
export const Flag = defineComponent({
  name: 'Flag',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-flag', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-flag>`. */
export type FlagElement = LmFlag;
