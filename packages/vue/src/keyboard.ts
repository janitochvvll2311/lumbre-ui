import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/keyboard';
import type { LmKeyboard } from '@lumbre-ui/components/keyboard';

/** Vue wrapper for `<lm-keyboard>`. */
export const Keyboard = defineComponent({
  name: 'Keyboard',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-keyboard', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-keyboard>`. */
export type KeyboardElement = LmKeyboard;
