import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/switch';
import type { LmSwitch } from '@lumbre-ui/components/switch';

/** Vue wrapper for `<lm-switch>`. */
export const Switch = defineComponent({
  name: 'Switch',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-switch', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-switch>`. */
export type SwitchElement = LmSwitch;
