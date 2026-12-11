import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/date-range-picker';
import type { LmDateRangePicker } from '@lumbre-ui/components/date-range-picker';

/** Vue wrapper for `<lm-date-range-picker>`. */
export const DateRangePicker = defineComponent({
  name: 'DateRangePicker',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-date-range-picker', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-date-range-picker>`. */
export type DateRangePickerElement = LmDateRangePicker;
