import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/media-player';
import type { LmMediaPlayer } from '@lumbre-ui/components/media-player';

/** Vue wrapper for `<lm-media-player>`. */
export const MediaPlayer = defineComponent({
  name: 'MediaPlayer',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('lm-media-player', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for `<lm-media-player>`. */
export type MediaPlayerElement = LmMediaPlayer;
