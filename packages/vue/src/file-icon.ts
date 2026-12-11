import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/file-icon';
import type { LmFileIcon } from '@lumbre-ui/components/file-icon';

/** Vue wrapper for `<lm-file-icon>`. */
export const FileIcon = defineComponent({
  name: 'FileIcon',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-file-icon', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-file-icon>`. */
export type FileIconElement = LmFileIcon;
