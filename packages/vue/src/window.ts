import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/window';
import type { LmWindow } from '@lumbre-ui/components/window';

/** Vue wrapper for `<lm-window>`. */
export const Window = defineComponent({
  name: 'Window',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-window', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-window>`. */
export type WindowElement = LmWindow;
