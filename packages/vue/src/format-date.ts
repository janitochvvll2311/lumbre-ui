import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/format-date';
import type { LmFormatDate } from '@lumbre-ui/components/format-date';

/** Vue wrapper for `<lm-format-date>`. */
export const FormatDate = defineComponent({
  name: 'FormatDate',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-format-date', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-format-date>`. */
export type FormatDateElement = LmFormatDate;
