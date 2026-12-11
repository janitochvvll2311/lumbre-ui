import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/time-picker';
import type { LmTimePicker } from '@lumbre-ui/components/time-picker';

/** Vue wrapper for `<lm-time-picker>`. */
export const TimePicker = defineComponent({
  name: 'TimePicker',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-time-picker', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-time-picker>`. */
export type TimePickerElement = LmTimePicker;
