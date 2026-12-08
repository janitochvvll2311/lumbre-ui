import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmBreadcrumb } from '@lumbre-ui/components/breadcrumb';

/** React wrapper for `<lm-breadcrumb>`. */
export const Breadcrumb = createComponent({
  react: React,
  tagName: 'lm-breadcrumb',
  elementClass: LmBreadcrumb,
  displayName: 'Breadcrumb',
});
