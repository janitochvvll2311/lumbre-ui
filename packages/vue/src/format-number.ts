import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/format-number';
import type { LmFormatNumber } from '@lumbre-ui/components/format-number';

/** Vue wrapper for `<lm-format-number>`. */
export const FormatNumber = defineComponent({
  name: 'FormatNumber',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-format-number', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-format-number>`. */
export type FormatNumberElement = LmFormatNumber;
