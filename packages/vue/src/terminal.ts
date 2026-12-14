import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/terminal';
import type { LmTerminal } from '@lumbre-ui/components/terminal';

/** Vue wrapper for `<lm-terminal>`. */
export const Terminal = defineComponent({
  name: 'Terminal',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-terminal', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-terminal>`. */
export type TerminalElement = LmTerminal;
