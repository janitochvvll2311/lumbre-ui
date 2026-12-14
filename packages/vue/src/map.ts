import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/map';
import type { LmMap } from '@lumbre-ui/components/map';

/** Vue wrapper for `<lm-map>`. */
export const Map = defineComponent({
  name: 'Map',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-map', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-map>`. */
export type MapElement = LmMap;
