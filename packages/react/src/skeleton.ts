import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmSkeleton } from '@lumbre-ui/components/skeleton';

/** React wrapper for `<lm-skeleton>`. */
export const Skeleton = createComponent({
  react: React,
  tagName: 'lm-skeleton',
  elementClass: LmSkeleton,
  displayName: 'Skeleton',
});
