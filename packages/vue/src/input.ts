import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/input';
import type { LmInput } from '@lumbre-ui/components/input';

/** Vue wrapper for `<lm-input>`. */
export const Input = defineComponent({
  name: 'Input',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-input', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-input>`. */
export type InputElement = LmInput;
