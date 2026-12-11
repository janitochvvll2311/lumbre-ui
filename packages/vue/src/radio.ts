import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/radio';
import type { LmRadio } from '@lumbre-ui/components/radio';

/** Vue wrapper for `<lm-radio>`. */
export const Radio = defineComponent({
  name: 'Radio',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-radio', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-radio>`. */
export type RadioElement = LmRadio;
