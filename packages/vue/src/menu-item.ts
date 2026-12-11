import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/menu';
import type { LmMenuItem } from '@lumbre-ui/components/menu';

/** Vue wrapper for `<lm-menu-item>`. */
export const MenuItem = defineComponent({
  name: 'MenuItem',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-menu-item', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-menu-item>`. */
export type MenuItemElement = LmMenuItem;
