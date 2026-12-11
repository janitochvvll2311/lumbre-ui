import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/select';
import type { LmSelect } from '@lumbre-ui/components/select';

/** Vue wrapper for `<lm-select>`. */
export const Select = defineComponent({
  name: 'Select',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-select', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-select>`. */
export type SelectElement = LmSelect;
