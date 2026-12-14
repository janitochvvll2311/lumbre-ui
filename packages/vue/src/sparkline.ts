import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/sparkline';
import type { LmSparkline } from '@lumbre-ui/components/sparkline';

/** Vue wrapper for `<lm-sparkline>`. */
export const Sparkline = defineComponent({
  name: 'Sparkline',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-sparkline', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-sparkline>`. */
export type SparklineElement = LmSparkline;
