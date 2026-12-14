import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/svg-editor';
import type { LmSvgEditor } from '@lumbre-ui/components/svg-editor';

/** Vue wrapper for `<lm-svg-editor>`. */
export const SvgEditor = defineComponent({
  name: 'SvgEditor',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-svg-editor', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-svg-editor>`. */
export type SvgEditorElement = LmSvgEditor;
