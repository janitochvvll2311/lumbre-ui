import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/scrollbar';
import type { LmScrollbar } from '@lumbre-ui/components/scrollbar';

/** Vue wrapper for `<lm-scrollbar>`. */
export const Scrollbar = defineComponent({
  name: 'Scrollbar',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-scrollbar', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-scrollbar>`. */
export type ScrollbarElement = LmScrollbar;
