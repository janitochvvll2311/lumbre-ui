import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmMediaPlayer } from '@lumbre-ui/components/media-player';

/** React wrapper for `<lm-media-player>`. */
export const MediaPlayer = createComponent({
  react: React,
  tagName: 'lm-media-player',
  elementClass: LmMediaPlayer,
  displayName: 'MediaPlayer',
  events: {
    onLmError: 'lm-error',
    onLmQualityChange: 'lm-quality-change',
    onLmPlay: 'lm-play',
    onLmPause: 'lm-pause',
    onLmTimeUpdate: 'lm-time-update',
    onLmEnded: 'lm-ended',
    onLmChapterChange: 'lm-chapter-change',
  },
});
