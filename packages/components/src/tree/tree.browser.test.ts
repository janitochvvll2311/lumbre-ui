import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { configureLumbreLocalization } from '@lumbre-ui/core/i18n';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './tree.js';
import type { LmTree } from './tree.js';
import type { LmTreeItem } from './tree-item.js';
import { treeItemStyles, treeStyles } from './tree.styles.js';

function createTree(): { tree: LmTree; root: LmTreeItem; file: LmTreeItem } {
  const main = document.createElement('main');
  const tree = document.createElement('lm-tree') as LmTree;
  tree.label = 'Files';
  tree.innerHTML = `
    <lm-tree-item value="src" label="src" expanded>
      <lm-tree-item value="index" label="index.ts"></lm-tree-item>
    </lm-tree-item>
    <lm-tree-item value="readme" label="README.md"></lm-tree-item>
  `;
  main.append(tree);
  document.body.append(main);
  return {
    tree,
    root: tree.querySelector('lm-tree-item') as LmTreeItem,
    file: [...tree.children][1] as LmTreeItem,
  };
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
  document.documentElement.removeAttribute('dir');
});

describe('lm-tree in the browser', () => {
  it('has no axe violations in light and dark themes', async () => {
    const { tree } = createTree();
    await tree.updateComplete;
    await Promise.all(
      [...tree.querySelectorAll('lm-tree-item')].map((item) => item.updateComplete),
    );

    for (const theme of ['light', 'dark'] as const) {
      document.documentElement.dataset.lmTheme = theme;
      await tree.updateComplete;
      await expectAxeClean();
    }
  });

  it('expands, selects and navigates with the keyboard', async () => {
    const { tree, root, file } = createTree();
    await tree.updateComplete;
    const changes: string[] = [];
    tree.addEventListener('lm-change', (event) => {
      changes.push((event as CustomEvent<{ value: string }>).detail.value);
    });

    root.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await tree.updateComplete;
    expect(root.expanded).toBe(false);

    await userEvent.keyboard('{ArrowRight}');
    await tree.updateComplete;
    expect(root.expanded).toBe(true);

    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await tree.updateComplete;
    expect(tree.value).toBe('readme');
    expect(file.selected).toBe(true);
    expect(changes).toEqual(['readme']);
  });

  it('requests lazy children from the toggle', async () => {
    const main = document.createElement('main');
    const tree = document.createElement('lm-tree') as LmTree;
    tree.label = 'Workspace';
    tree.innerHTML = '<lm-tree-item value="lazy" label="Remote" has-children></lm-tree-item>';
    main.append(tree);
    document.body.append(main);
    await tree.updateComplete;
    const item = tree.querySelector('lm-tree-item') as LmTreeItem;
    const expanded: string[] = [];
    tree.addEventListener('lm-expand', (event) => {
      expanded.push((event as CustomEvent<{ value: string }>).detail.value);
    });

    item.shadowRoot?.querySelector<HTMLButtonElement>('[part~="toggle"]')?.click();
    await tree.updateComplete;
    expect(expanded).toEqual(['lazy']);
  });

  it('supports RTL, localized names, forced colors and reduced motion', async () => {
    await configureLumbreLocalization({ locale: 'es' });
    document.documentElement.dir = 'rtl';
    const { tree, root } = createTree();
    tree.label = '';
    await tree.updateComplete;
    await root.updateComplete;

    const base = tree.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('aria-label')).toBe('Árbol');
    expect(tree.matches(':dir(rtl)')).toBe(true);

    const collapse = root.shadowRoot?.querySelector<HTMLButtonElement>('[part~="toggle"]');
    expect(collapse?.getAttribute('aria-label')).toBe('Contraer');
    root.expanded = false;
    await root.updateComplete;
    const expand = root.shadowRoot?.querySelector<HTMLButtonElement>('[part~="toggle"]');
    expect(expand?.getAttribute('aria-label')).toBe('Expandir');

    const styles = `${treeStyles.cssText}\n${treeItemStyles.cssText}`;
    expect(styles).toContain('prefers-reduced-motion: reduce');
    expect(styles).toContain('transition: none');
    expect(styles).toContain('forced-colors: active');
    expect(styles).toContain('HighlightText');
    expect(styles).toContain('GrayText');
    expect(styles).toContain('margin-inline-start');
    await expectAxeClean();
    await configureLumbreLocalization({ locale: 'en' });
  });
});
