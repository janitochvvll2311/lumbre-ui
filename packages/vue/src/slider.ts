import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/slider';
import type { LmSlider } from '@lumbre-ui/components/slider';

/** Vue wrapper for `<lm-slider>`. */
export const Slider = defineComponent({
  name: 'Slider',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-slider', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-slider>`. */
export type SliderElement = LmSlider;
