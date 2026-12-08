import * as React from 'react';
import { createComponent } from '@lit/react';
import { LmCluster } from '@lumbre-ui/components/cluster';

/** React wrapper for `<lm-cluster>`. */
export const Cluster = createComponent({
  react: React,
  tagName: 'lm-cluster',
  elementClass: LmCluster,
  displayName: 'Cluster',
});
