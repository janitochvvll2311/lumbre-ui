import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/calendar';
import type { LmCalendar } from '@lumbre-ui/components/calendar';

/** Vue wrapper for `<lm-calendar>`. */
export const Calendar = defineComponent({
  name: 'Calendar',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-calendar', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-calendar>`. */
export type CalendarElement = LmCalendar;
