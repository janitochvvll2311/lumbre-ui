import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmMenuItem } from '@lumbre-ui/components/menu';

/** React wrapper for `<lm-menu-item>`. */
export const MenuItem = createComponent({
  react: React,
  tagName: 'lm-menu-item',
  elementClass: LmMenuItem,
  displayName: 'MenuItem',
});
