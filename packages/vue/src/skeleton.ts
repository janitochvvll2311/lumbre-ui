import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/skeleton';
import type { LmSkeleton } from '@lumbre-ui/components/skeleton';

/** Vue wrapper for `<lm-skeleton>`. */
export const Skeleton = defineComponent({
  name: 'Skeleton',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-skeleton', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-skeleton>`. */
export type SkeletonElement = LmSkeleton;
