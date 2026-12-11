import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/time-list';
import type { LmTimeList } from '@lumbre-ui/components/time-list';

/** Vue wrapper for `<lm-time-list>`. */
export const TimeList = defineComponent({
  name: 'TimeList',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-time-list', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-time-list>`. */
export type TimeListElement = LmTimeList;
