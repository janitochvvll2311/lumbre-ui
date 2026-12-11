import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/menu';
import type { LmMenu } from '@lumbre-ui/components/menu';

/** Vue wrapper for `<lm-menu>`. */
export const Menu = defineComponent({
  name: 'Menu',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-menu', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-menu>`. */
export type MenuElement = LmMenu;
