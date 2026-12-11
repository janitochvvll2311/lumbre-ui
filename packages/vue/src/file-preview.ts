import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/file-preview';
import type { LmFilePreview } from '@lumbre-ui/components/file-preview';

/** Vue wrapper for `<lm-file-preview>`. */
export const FilePreview = defineComponent({
  name: 'FilePreview',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-file-preview', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-file-preview>`. */
export type FilePreviewElement = LmFilePreview;
