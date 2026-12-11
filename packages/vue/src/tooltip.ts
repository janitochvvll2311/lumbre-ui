import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/tooltip';
import type { LmTooltip } from '@lumbre-ui/components/tooltip';

/** Vue wrapper for `<lm-tooltip>`. */
export const Tooltip = defineComponent({
  name: 'Tooltip',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-tooltip', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-tooltip>`. */
export type TooltipElement = LmTooltip;
