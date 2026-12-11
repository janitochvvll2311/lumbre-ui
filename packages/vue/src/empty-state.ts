import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/empty-state';
import type { LmEmptyState } from '@lumbre-ui/components/empty-state';

/** Vue wrapper for `<lm-empty-state>`. */
export const EmptyState = defineComponent({
  name: 'EmptyState',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-empty-state', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-empty-state>`. */
export type EmptyStateElement = LmEmptyState;
