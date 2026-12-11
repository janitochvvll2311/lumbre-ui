import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/file-picker';
import type { LmFilePicker } from '@lumbre-ui/components/file-picker';

/** Vue wrapper for `<lm-file-picker>`. */
export const FilePicker = defineComponent({
  name: 'FilePicker',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-file-picker', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-file-picker>`. */
export type FilePickerElement = LmFilePicker;
