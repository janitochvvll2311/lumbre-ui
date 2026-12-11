import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/timezone-picker';
import type { LmTimeZonePicker } from '@lumbre-ui/components/timezone-picker';

/** Vue wrapper for `<lm-timezone-picker>`. */
export const TimeZonePicker = defineComponent({
  name: 'TimeZonePicker',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-timezone-picker', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-timezone-picker>`. */
export type TimeZonePickerElement = LmTimeZonePicker;
