import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/toast';
import type { LmToast } from '@lumbre-ui/components/toast';

/** Vue wrapper for `<lm-toast>`. */
export const Toast = defineComponent({
  name: 'Toast',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-toast', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-toast>`. */
export type ToastElement = LmToast;
