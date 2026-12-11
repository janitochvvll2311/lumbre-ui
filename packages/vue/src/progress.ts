import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/progress';
import type { LmProgress } from '@lumbre-ui/components/progress';

/** Vue wrapper for `<lm-progress>`. */
export const Progress = defineComponent({
  name: 'Progress',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-progress', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-progress>`. */
export type ProgressElement = LmProgress;
