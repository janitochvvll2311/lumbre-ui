import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmListItem } from '@lumbre-ui/components/list';

/** React wrapper for `<lm-list-item>`. */
export const ListItem = createComponent({
  react: React,
  tagName: 'lm-list-item',
  elementClass: LmListItem,
  displayName: 'ListItem',
});
