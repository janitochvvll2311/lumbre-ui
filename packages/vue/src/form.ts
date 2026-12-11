import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/form';
import type { LmForm } from '@lumbre-ui/components/form';

/** Vue wrapper for `<lm-form>`. */
export const Form = defineComponent({
  name: 'Form',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-form', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-form>`. */
export type FormElement = LmForm;
