import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmEmptyState } from '@lumbre-ui/components/empty-state';

/** React wrapper for `<lm-empty-state>`. */
export const EmptyState = createComponent({
  react: React,
  tagName: 'lm-empty-state',
  elementClass: LmEmptyState,
  displayName: 'EmptyState',
});
