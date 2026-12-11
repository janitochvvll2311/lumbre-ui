import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/checkbox';
import type { LmCheckbox } from '@lumbre-ui/components/checkbox';

/** Vue wrapper for `<lm-checkbox>`. */
export const Checkbox = defineComponent({
  name: 'Checkbox',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-checkbox', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-checkbox>`. */
export type CheckboxElement = LmCheckbox;
