import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/field';
import type { LmField } from '@lumbre-ui/components/field';

/** Vue wrapper for `<lm-field>`. */
export const Field = defineComponent({
  name: 'Field',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-field', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-field>`. */
export type FieldElement = LmField;
