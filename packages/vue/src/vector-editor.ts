import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/vector-editor';
import type { LmVectorEditor } from '@lumbre-ui/components/vector-editor';

/** Vue wrapper for `<lm-vector-editor>`. */
export const VectorEditor = defineComponent({
  name: 'VectorEditor',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-vector-editor', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-vector-editor>`. */
export type VectorEditorElement = LmVectorEditor;
