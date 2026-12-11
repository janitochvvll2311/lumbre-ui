import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/popover';
import type { LmPopover } from '@lumbre-ui/components/popover';

/** Vue wrapper for `<lm-popover>`. */
export const Popover = defineComponent({
  name: 'Popover',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-popover', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-popover>`. */
export type PopoverElement = LmPopover;
