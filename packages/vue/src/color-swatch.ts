import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/color-swatch';
import type { LmColorSwatch } from '@lumbre-ui/components/color-swatch';

/** Vue wrapper for `<lm-color-swatch>`. */
export const ColorSwatch = defineComponent({
  name: 'ColorSwatch',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-color-swatch', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-color-swatch>`. */
export type ColorSwatchElement = LmColorSwatch;
