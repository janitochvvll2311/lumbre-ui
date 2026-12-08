import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmMenu } from '@lumbre-ui/components/menu';

/** React wrapper for `<lm-menu>`. */
export const Menu = createComponent({
  react: React,
  tagName: 'lm-menu',
  elementClass: LmMenu,
  displayName: 'Menu',
  events: {
    onLmOpen: 'lm-open',
    onLmClose: 'lm-close',
  },
});
