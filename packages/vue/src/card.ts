import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/card';
import type { LmCard } from '@lumbre-ui/components/card';

/** Vue wrapper for `<lm-card>`. */
export const Card = defineComponent({
  name: 'Card',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-card', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-card>`. */
export type CardElement = LmCard;
