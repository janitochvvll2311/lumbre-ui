import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/textarea';
import type { LmTextarea } from '@lumbre-ui/components/textarea';

/** Vue wrapper for `<lm-textarea>`. */
export const Textarea = defineComponent({
  name: 'Textarea',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-textarea', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-textarea>`. */
export type TextareaElement = LmTextarea;
