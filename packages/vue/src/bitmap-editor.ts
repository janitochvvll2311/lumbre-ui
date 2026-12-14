import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/bitmap-editor';
import type { LmBitmapEditor } from '@lumbre-ui/components/bitmap-editor';

/** Vue wrapper for `<lm-bitmap-editor>`. */
export const BitmapEditor = defineComponent({
  name: 'BitmapEditor',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-bitmap-editor', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-bitmap-editor>`. */
export type BitmapEditorElement = LmBitmapEditor;
