import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/table';
import type { LmTable } from '@lumbre-ui/components/table';

/** Vue wrapper for `<lm-table>`. */
export const Table = defineComponent({
  name: 'Table',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-table', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-table>`. */
export type TableElement = LmTable;
