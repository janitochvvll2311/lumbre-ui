import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/prompt';
import type { LmPrompt } from '@lumbre-ui/components/prompt';

/** Vue wrapper for `<lm-prompt>`. */
export const Prompt = defineComponent({
  name: 'Prompt',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-prompt', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-prompt>`. */
export type PromptElement = LmPrompt;
