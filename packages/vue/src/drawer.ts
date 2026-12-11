import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/drawer';
import type { LmDrawer } from '@lumbre-ui/components/drawer';

/** Vue wrapper for `<lm-drawer>`. */
export const Drawer = defineComponent({
  name: 'Drawer',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-drawer', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-drawer>`. */
export type DrawerElement = LmDrawer;
