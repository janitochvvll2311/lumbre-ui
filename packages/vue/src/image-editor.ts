import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/image-editor';
import type { LmImageEditor } from '@lumbre-ui/components/image-editor';

/** Vue wrapper for `<lm-image-editor>`. */
export const ImageEditor = defineComponent({
  name: 'ImageEditor',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-image-editor', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-image-editor>`. */
export type ImageEditorElement = LmImageEditor;
