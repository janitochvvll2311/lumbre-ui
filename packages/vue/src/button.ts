import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/button';
import type { LmButton } from '@lumbre-ui/components/button';

/** Vue wrapper for `<lm-button>`. */
export const Button = defineComponent({
  name: 'Button',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-button', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-button>`. */
export type ButtonElement = LmButton;
