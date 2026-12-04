import { afterEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import '@lumbre-ui/tokens/tokens.css';
import './stack.js';
import '../cluster/cluster.js';
import type { LmStack } from './stack.js';

function createStack(children = 3): LmStack {
  const main = document.createElement('main');
  main.style.inlineSize = '640px';
  const stack = document.createElement('lm-stack') as LmStack;
  for (let index = 0; index < children; index += 1) {
    const item = document.createElement('div');
    item.textContent = `Item ${index + 1}`;
    stack.append(item);
  }
  main.append(stack);
  document.body.append(main);
  return stack;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-stack in the browser', () => {
  it('lays out children in a column with the default gap', async () => {
    const stack = createStack();
    await stack.updateComplete;

    const styles = getComputedStyle(stack);
    expect(styles.display).toBe('flex');
    expect(styles.flexDirection).toBe('column');
    expect(styles.rowGap).toBe('16px');
    expect(styles.alignItems).toBe('stretch');
    expect(styles.containerType).toBe('inline-size');
  });

  it('applies gap, align and justify from attributes', async () => {
    const stack = createStack();
    stack.gap = 'xl';
    stack.align = 'center';
    stack.justify = 'between';
    await stack.updateComplete;

    const styles = getComputedStyle(stack);
    expect(styles.rowGap).toBe('32px');
    expect(styles.alignItems).toBe('center');
    expect(styles.justifyContent).toBe('space-between');
  });

  it('does not leak its gap into a nested layout', async () => {
    const stack = createStack(1);
    stack.gap = 'none';
    const cluster = document.createElement('lm-cluster');
    cluster.append(document.createElement('span'), document.createElement('span'));
    stack.append(cluster);
    await stack.updateComplete;

    await cluster.updateComplete;
    expect(getComputedStyle(cluster).columnGap).toBe('16px');
  });

  it('opts out of size containment when used as a flex item', async () => {
    const main = document.createElement('main');
    main.style.display = 'flex';
    main.style.inlineSize = '640px';
    const stack = document.createElement('lm-stack') as LmStack;
    stack.append(document.createTextNode('Intrinsic content'));
    main.append(stack);
    document.body.append(main);
    await stack.updateComplete;

    expect(stack.getBoundingClientRect().width).toBeLessThan(2);

    stack.container = 'none';
    await stack.updateComplete;

    expect(getComputedStyle(stack).containerType).toBe('normal');
    expect(stack.getBoundingClientRect().width).toBeGreaterThan(10);
  });

  it('has no axe violations', async () => {
    const stack = createStack();
    await stack.updateComplete;

    const results = await axe.run(document.body);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
});
