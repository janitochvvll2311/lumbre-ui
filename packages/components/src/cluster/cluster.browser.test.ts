import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '@lumbre-ui/tokens/tokens.css';
import './cluster.js';
import type { LmCluster } from './cluster.js';

function createCluster(children = 3): LmCluster {
  const main = document.createElement('main');
  main.style.inlineSize = '320px';
  const cluster = document.createElement('lm-cluster') as LmCluster;
  for (let index = 0; index < children; index += 1) {
    const item = document.createElement('span');
    item.textContent = `Item ${index + 1}`;
    cluster.append(item);
  }
  main.append(cluster);
  document.body.append(main);
  return cluster;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-cluster in the browser', () => {
  it('lays out children in a wrapping row', async () => {
    const cluster = createCluster();
    await cluster.updateComplete;

    const styles = getComputedStyle(cluster);
    expect(styles.display).toBe('flex');
    expect(styles.flexWrap).toBe('wrap');
    expect(styles.rowGap).toBe('16px');
    expect(styles.columnGap).toBe('16px');
    expect(styles.alignItems).toBe('center');
    expect(styles.containerType).toBe('inline-size');
  });

  it('applies gap, align and justify from attributes', async () => {
    const cluster = createCluster();
    cluster.gap = 'sm';
    cluster.align = 'end';
    cluster.justify = 'around';
    await cluster.updateComplete;

    const styles = getComputedStyle(cluster);
    expect(styles.columnGap).toBe('8px');
    expect(styles.alignItems).toBe('end');
    expect(styles.justifyContent).toBe('space-around');
  });

  it('has no axe violations', async () => {
    const cluster = createCluster();
    await cluster.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
