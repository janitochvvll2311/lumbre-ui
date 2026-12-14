import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/repl';
import type { LmRepl } from '@lumbre-ui/components/repl';

/** Vue wrapper for `<lm-repl>`. */
export const Repl = defineComponent({
  name: 'Repl',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-repl', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-repl>`. */
export type ReplElement = LmRepl;
