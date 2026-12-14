import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/console';
import type { LmConsole } from '@lumbre-ui/components/console';

/** Vue wrapper for `<lm-console>`. */
export const Console = defineComponent({
  name: 'Console',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-console', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-console>`. */
export type ConsoleElement = LmConsole;
