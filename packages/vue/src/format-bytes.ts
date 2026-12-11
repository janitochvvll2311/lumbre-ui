import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/format-bytes';
import type { LmFormatBytes } from '@lumbre-ui/components/format-bytes';

/** Vue wrapper for `<lm-format-bytes>`. */
export const FormatBytes = defineComponent({
  name: 'FormatBytes',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-format-bytes', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-format-bytes>`. */
export type FormatBytesElement = LmFormatBytes;
