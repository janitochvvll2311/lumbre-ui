import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/breadcrumb';
import type { LmBreadcrumbItem } from '@lumbre-ui/components/breadcrumb';

/** Vue wrapper for `<lm-breadcrumb-item>`. */
export const BreadcrumbItem = defineComponent({
  name: 'BreadcrumbItem',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-breadcrumb-item', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-breadcrumb-item>`. */
export type BreadcrumbItemElement = LmBreadcrumbItem;
