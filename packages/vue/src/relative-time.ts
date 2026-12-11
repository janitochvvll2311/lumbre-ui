import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/relative-time';
import type { LmRelativeTime } from '@lumbre-ui/components/relative-time';

/** Vue wrapper for `<lm-relative-time>`. */
export const RelativeTime = defineComponent({
  name: 'RelativeTime',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-relative-time', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-relative-time>`. */
export type RelativeTimeElement = LmRelativeTime;
