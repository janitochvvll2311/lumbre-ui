import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/keyboard';
import type { LmKeyboardKey } from '@lumbre-ui/components/keyboard';

/** Vue wrapper for `<lm-keyboard-key>`. */
export const KeyboardKey = defineComponent({
  name: 'KeyboardKey',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-keyboard-key', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-keyboard-key>`. */
export type KeyboardKeyElement = LmKeyboardKey;
