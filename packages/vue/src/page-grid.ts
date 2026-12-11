import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/page-grid';
import type { LmPageGrid } from '@lumbre-ui/components/page-grid';

/** Vue wrapper for `<lm-page-grid>`. */
export const PageGrid = defineComponent({
  name: 'PageGrid',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-page-grid', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-page-grid>`. */
export type PageGridElement = LmPageGrid;
