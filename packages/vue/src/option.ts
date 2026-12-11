import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/option';
import type { LmOption } from '@lumbre-ui/components/option';

/** Vue wrapper for `<lm-option>`. */
export const Option = defineComponent({
  name: 'Option',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-option', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-option>`. */
export type OptionElement = LmOption;
