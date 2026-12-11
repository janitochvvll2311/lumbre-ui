import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/color-picker';
import type { LmColorPicker } from '@lumbre-ui/components/color-picker';

/** Vue wrapper for `<lm-color-picker>`. */
export const ColorPicker = defineComponent({
  name: 'ColorPicker',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-color-picker', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-color-picker>`. */
export type ColorPickerElement = LmColorPicker;
