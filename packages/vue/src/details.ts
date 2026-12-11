import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/details';
import type { LmDetails } from '@lumbre-ui/components/details';

/** Vue wrapper for `<lm-details>`. */
export const Details = defineComponent({
  name: 'Details',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-details', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-details>`. */
export type DetailsElement = LmDetails;
