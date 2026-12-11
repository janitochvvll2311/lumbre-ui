import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/accordion';
import type { LmAccordion } from '@lumbre-ui/components/accordion';

/** Vue wrapper for `<lm-accordion>`. */
export const Accordion = defineComponent({
  name: 'Accordion',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-accordion', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-accordion>`. */
export type AccordionElement = LmAccordion;
