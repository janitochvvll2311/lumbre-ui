import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/code';
import type { LmCode } from '@lumbre-ui/components/code';

/** Vue wrapper for `<lm-code>`. */
export const Code = defineComponent({
  name: 'Code',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-code', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-code>`. */
export type CodeElement = LmCode;
