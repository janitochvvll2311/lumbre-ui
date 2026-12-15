import { afterEach, describe, expect, it, vi } from 'vitest';
import './tree.js';
import './tree-item.js';
import type { LmTree } from './tree.js';
import type { LmTreeItem } from './tree-item.js';

function createTree(): { tree: LmTree; root: LmTreeItem; child: LmTreeItem; file: LmTreeItem } {
  const tree = document.createElement('lm-tree') as LmTree;
  tree.label = 'Files';
  tree.innerHTML = `
    <lm-tree-item value="src" label="src" expanded>
      <lm-tree-item value="index" label="index.ts"></lm-tree-item>
    </lm-tree-item>
    <lm-tree-item value="readme" label="README.md"></lm-tree-item>
  `;
  document.body.append(tree);
  return {
    tree,
    root: tree.querySelector('lm-tree-item') as LmTreeItem,
    child: tree.querySelector('lm-tree-item lm-tree-item') as LmTreeItem,
    file: [...tree.children][1] as LmTreeItem,
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-tree', () => {
  it('assigns tree roles, levels and expanded state', async () => {
    const { tree, root, child, file } = createTree();
    await tree.updateComplete;

    expect(root.getAttribute('role')).toBe('treeitem');
    expect(root.getAttribute('aria-level')).toBe('1');
    expect(root.getAttribute('aria-expanded')).toBe('true');
    expect(child.getAttribute('aria-level')).toBe('2');
    expect(file.getAttribute('aria-level')).toBe('1');
    expect(root.tabIndex).toBe(0);
  });

  it('selects a node with click and emits lm-change', async () => {
    const { tree, file } = createTree();
    await tree.updateComplete;
    const onChange = vi.fn();
    tree.addEventListener('lm-change', onChange);

    file.click();
    await tree.updateComplete;

    expect(file.selected).toBe(true);
    expect(tree.value).toBe('readme');
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: 'readme', values: ['readme'] } }),
    );
  });

  it('navigates visible nodes with the keyboard', async () => {
    const { tree, root, child } = createTree();
    await tree.updateComplete;
    root.focus();
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await tree.updateComplete;
    expect(document.activeElement).toBe(child);

    child.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await tree.updateComplete;
    expect(document.activeElement).toBe(root);
  });

  it('collapses with ArrowLeft and expands with ArrowRight', async () => {
    const { tree, root, child } = createTree();
    await tree.updateComplete;
    root.focus();
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await tree.updateComplete;
    expect(root.expanded).toBe(false);

    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await tree.updateComplete;
    expect(root.expanded).toBe(true);

    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await tree.updateComplete;
    expect(document.activeElement).toBe(child);
  });

  it('skips disabled items during keyboard navigation', async () => {
    const tree = document.createElement('lm-tree') as LmTree;
    tree.label = 'Files';
    tree.innerHTML = `
      <lm-tree-item value="root" label="root" expanded>
        <lm-tree-item value="disabled" label="disabled" disabled></lm-tree-item>
        <lm-tree-item value="child" label="child"></lm-tree-item>
      </lm-tree-item>
      <lm-tree-item value="last" label="last"></lm-tree-item>
    `;
    document.body.append(tree);
    await tree.updateComplete;
    const root = tree.querySelector('lm-tree-item[value="root"]') as LmTreeItem;
    const child = tree.querySelector('lm-tree-item[value="child"]') as LmTreeItem;
    const last = tree.querySelector('lm-tree-item[value="last"]') as LmTreeItem;
    const disabled = tree.querySelector('lm-tree-item[value="disabled"]') as LmTreeItem;

    root.focus();
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await tree.updateComplete;
    expect(document.activeElement).toBe(child);
    expect(disabled.tabIndex).toBe(-1);

    child.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await tree.updateComplete;
    expect(document.activeElement).toBe(last);

    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    await tree.updateComplete;
    expect(document.activeElement).toBe(root);
  });

  it('emits lm-expand for lazy nodes', async () => {
    const tree = document.createElement('lm-tree') as LmTree;
    tree.innerHTML = '<lm-tree-item value="lazy" label="Lazy" has-children></lm-tree-item>';
    document.body.append(tree);
    await tree.updateComplete;
    const item = tree.querySelector('lm-tree-item') as LmTreeItem;
    const onExpand = vi.fn();
    tree.addEventListener('lm-expand', onExpand);

    const toggle = item.shadowRoot?.querySelector<HTMLButtonElement>('[part~="toggle"]');
    toggle?.click();
    await tree.updateComplete;

    expect(item.expanded).toBe(true);
    expect(onExpand).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { item, value: 'lazy' } }),
    );
  });

  it('supports multiple selection', async () => {
    const { tree, root, file } = createTree();
    tree.selectionMode = 'multiple';
    await tree.updateComplete;
    root.click();
    file.click();
    await tree.updateComplete;

    expect(tree.selectedValues).toEqual(['src', 'readme']);
    expect(root.getAttribute('aria-selected')).toBe('true');
    expect(file.getAttribute('aria-selected')).toBe('true');
  });
});
