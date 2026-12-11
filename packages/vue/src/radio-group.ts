import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/radio-group';
import type { LmRadioGroup } from '@lumbre-ui/components/radio-group';

/** Vue wrapper for `<lm-radio-group>`. */
export const RadioGroup = defineComponent({
  name: 'RadioGroup',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-radio-group', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-radio-group>`. */
export type RadioGroupElement = LmRadioGroup;
