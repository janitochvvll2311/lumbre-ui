import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/row';
import type { LmRow } from '@lumbre-ui/components/row';

/** Vue wrapper for `<lm-row>`. */
export const Row = defineComponent({
  name: 'Row',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-row', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-row>`. */
export type RowElement = LmRow;
