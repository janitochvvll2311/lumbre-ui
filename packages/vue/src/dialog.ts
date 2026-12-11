import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/dialog';
import type { LmDialog } from '@lumbre-ui/components/dialog';

/** Vue wrapper for `<lm-dialog>`. */
export const Dialog = defineComponent({
  name: 'Dialog',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-dialog', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-dialog>`. */
export type DialogElement = LmDialog;
