import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/date-picker';
import type { LmDatePicker } from '@lumbre-ui/components/date-picker';

/** Vue wrapper for `<lm-date-picker>`. */
export const DatePicker = defineComponent({
  name: 'DatePicker',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-date-picker', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-date-picker>`. */
export type DatePickerElement = LmDatePicker;
