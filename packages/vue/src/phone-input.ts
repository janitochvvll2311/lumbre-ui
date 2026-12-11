import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/phone-input';
import type { LmPhoneInput } from '@lumbre-ui/components/phone-input';

/** Vue wrapper for `<lm-phone-input>`. */
export const PhoneInput = defineComponent({
  name: 'PhoneInput',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-phone-input', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-phone-input>`. */
export type PhoneInputElement = LmPhoneInput;
