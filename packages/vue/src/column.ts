import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/column';
import type { LmColumn } from '@lumbre-ui/components/column';

/** Vue wrapper for `<lm-column>`. */
export const Column = defineComponent({
  name: 'Column',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-column', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-column>`. */
export type ColumnElement = LmColumn;
