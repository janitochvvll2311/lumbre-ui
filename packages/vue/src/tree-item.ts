import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/tree';
import type { LmTreeItem } from '@lumbre-ui/components/tree';

/** Vue wrapper for `<lm-tree-item>`. */
export const TreeItem = defineComponent({
  name: 'TreeItem',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-tree-item', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-tree-item>`. */
export type TreeItemElement = LmTreeItem;
