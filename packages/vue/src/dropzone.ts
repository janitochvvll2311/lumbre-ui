import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/dropzone';
import type { LmDropzone } from '@lumbre-ui/components/dropzone';

/** Vue wrapper for `<lm-dropzone>`. */
export const Dropzone = defineComponent({
  name: 'Dropzone',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-dropzone', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-dropzone>`. */
export type DropzoneElement = LmDropzone;
