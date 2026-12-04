import { afterEach, describe, expect, it } from 'vitest';
import './cluster.js';
import type { LmCluster } from './cluster.js';

function createCluster(): LmCluster {
  const cluster = document.createElement('lm-cluster') as LmCluster;
  document.body.append(cluster);
  return cluster;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-cluster', () => {
  it('exposes defaults and renders a slot', async () => {
    const cluster = createCluster();
    await cluster.updateComplete;

    expect(cluster.gap).toBe('md');
    expect(cluster.align).toBe('center');
    expect(cluster.justify).toBe('start');
    expect(cluster.container).toBe('inline-size');
    expect(cluster.shadowRoot?.querySelector('slot')).not.toBeNull();
  });

  it('reflects spacing and alignment attributes', async () => {
    const cluster = createCluster();
    cluster.gap = 'sm';
    cluster.align = 'end';
    cluster.justify = 'around';
    await cluster.updateComplete;

    expect(cluster.getAttribute('gap')).toBe('sm');
    expect(cluster.getAttribute('align')).toBe('end');
    expect(cluster.getAttribute('justify')).toBe('around');
  });
});
