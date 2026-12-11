import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/format-phone';
import type { LmFormatPhone } from '@lumbre-ui/components/format-phone';

/** Vue wrapper for `<lm-format-phone>`. */
export const FormatPhone = defineComponent({
  name: 'FormatPhone',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-format-phone', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-format-phone>`. */
export type FormatPhoneElement = LmFormatPhone;
