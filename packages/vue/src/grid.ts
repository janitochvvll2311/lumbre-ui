import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/grid';
import type { LmGrid } from '@lumbre-ui/components/grid';

/** Vue wrapper for `<lm-grid>`. */
export const Grid = defineComponent({
  name: 'Grid',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-grid', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-grid>`. */
export type GridElement = LmGrid;
