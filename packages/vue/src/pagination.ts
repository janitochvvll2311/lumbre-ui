import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/pagination';
import type { LmPagination } from '@lumbre-ui/components/pagination';

/** Vue wrapper for `<lm-pagination>`. */
export const Pagination = defineComponent({
  name: 'Pagination',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-pagination', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-pagination>`. */
export type PaginationElement = LmPagination;
