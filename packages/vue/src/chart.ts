import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/chart';
import type { LmChart } from '@lumbre-ui/components/chart';

/** Vue wrapper for `<lm-chart>`. */
export const Chart = defineComponent({
  name: 'Chart',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-chart', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-chart>`. */
export type ChartElement = LmChart;
