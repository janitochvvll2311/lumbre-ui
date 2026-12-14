import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/image-preview';
import type { LmImagePreview } from '@lumbre-ui/components/image-preview';

/** Vue wrapper for `<lm-image-preview>`. */
export const ImagePreview = defineComponent({
  name: 'ImagePreview',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-image-preview', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-image-preview>`. */
export type ImagePreviewElement = LmImagePreview;
