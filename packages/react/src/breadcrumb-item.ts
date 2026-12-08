import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmBreadcrumbItem } from '@lumbre-ui/components/breadcrumb';

/** React wrapper for `<lm-breadcrumb-item>`. */
export const BreadcrumbItem = createComponent({
  react: React,
  tagName: 'lm-breadcrumb-item',
  elementClass: LmBreadcrumbItem,
  displayName: 'BreadcrumbItem',
});
