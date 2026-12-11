import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/list';
import type { LmList } from '@lumbre-ui/components/list';

/** Vue wrapper for `<lm-list>`. */
export const List = defineComponent({
  name: 'List',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-list', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-list>`. */
export type ListElement = LmList;
