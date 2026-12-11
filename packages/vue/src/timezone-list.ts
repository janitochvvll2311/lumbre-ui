import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/timezone-list';
import type { LmTimeZoneList } from '@lumbre-ui/components/timezone-list';

/** Vue wrapper for `<lm-timezone-list>`. */
export const TimeZoneList = defineComponent({
  name: 'TimeZoneList',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-timezone-list', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-timezone-list>`. */
export type TimeZoneListElement = LmTimeZoneList;
