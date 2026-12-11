import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/alert';
import type { LmAlert } from '@lumbre-ui/components/alert';

/** Vue wrapper for `<lm-alert>`. */
export const Alert = defineComponent({
  name: 'Alert',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-alert', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-alert>`. */
export type AlertElement = LmAlert;
