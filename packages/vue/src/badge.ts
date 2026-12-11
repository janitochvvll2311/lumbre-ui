import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/badge';
import type { LmBadge } from '@lumbre-ui/components/badge';

/** Vue wrapper for `<lm-badge>`. */
export const Badge = defineComponent({
  name: 'Badge',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-badge', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-badge>`. */
export type BadgeElement = LmBadge;
