import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/editor';
import type { LmEditor } from '@lumbre-ui/components/editor';

/** Vue wrapper for `<lm-editor>`. */
export const Editor = defineComponent({
  name: 'Editor',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-editor', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-editor>`. */
export type EditorElement = LmEditor;
