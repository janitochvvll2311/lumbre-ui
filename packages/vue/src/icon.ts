import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/icon';
import type { LmIcon } from '@lumbre-ui/components/icon';

/** Vue wrapper for `<lm-icon>`. */
export const Icon = defineComponent({
  name: 'Icon',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-icon', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-icon>`. */
export type IconElement = LmIcon;
