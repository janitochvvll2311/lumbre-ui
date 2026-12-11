import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/tree';
import type { LmTree } from '@lumbre-ui/components/tree';

/** Vue wrapper for `<lm-tree>`. */
export const Tree = defineComponent({
  name: 'Tree',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-tree', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-tree>`. */
export type TreeElement = LmTree;
