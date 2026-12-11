import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/spinner';
import type { LmSpinner } from '@lumbre-ui/components/spinner';

/** Vue wrapper for `<lm-spinner>`. */
export const Spinner = defineComponent({
  name: 'Spinner',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-spinner', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-spinner>`. */
export type SpinnerElement = LmSpinner;
