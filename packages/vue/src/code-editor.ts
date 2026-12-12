import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/code-editor';
import type { LmCodeEditor } from '@lumbre-ui/components/code-editor';

/** Vue wrapper for `<lm-code-editor>`. */
export const CodeEditor = defineComponent({
  name: 'CodeEditor',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-code-editor', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-code-editor>`. */
export type CodeEditorElement = LmCodeEditor;
