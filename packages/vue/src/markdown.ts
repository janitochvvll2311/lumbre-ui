import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/markdown';
import type { LmMarkdown } from '@lumbre-ui/components/markdown';

/** Vue wrapper for `<lm-markdown>`. */
export const Markdown = defineComponent({
  name: 'Markdown',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-markdown', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-markdown>`. */
export type MarkdownElement = LmMarkdown;
