import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/breadcrumb';
import type { LmBreadcrumb } from '@lumbre-ui/components/breadcrumb';

/** Vue wrapper for `<lm-breadcrumb>`. */
export const Breadcrumb = defineComponent({
  name: 'Breadcrumb',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-breadcrumb', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-breadcrumb>`. */
export type BreadcrumbElement = LmBreadcrumb;
