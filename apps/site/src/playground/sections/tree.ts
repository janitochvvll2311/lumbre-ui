// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/tree';
import type { LmSelect, LmTree, LmTreeItem } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="tree">
      <h2>Tree</h2>
      <lm-tree label="Project files">
        <lm-tree-item value="src" label="src" expanded>
          <lm-tree-item value="components" label="components">
            <lm-tree-item value="button" label="button.ts"></lm-tree-item>
            <lm-tree-item value="panel" label="panel.ts"></lm-tree-item>
          </lm-tree-item>
          <lm-tree-item value="index" label="index.ts"></lm-tree-item>
        </lm-tree-item>
        <lm-tree-item value="readme" label="README.md"></lm-tree-item>
        <lm-tree-item value="lazy" label="Lazy folder" has-children></lm-tree-item>
      </lm-tree>
    </section>

    <section class="section" data-page="tree">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="tree-mode" label="Selection" value="single">
          <option value="none">None</option>
          <option value="single">Single</option>
          <option value="multiple">Multiple</option>
        </lm-select>
        <lm-select id="tree-value" label="Value" value="index">
          <option value="">None</option>
          <option value="src">src</option>
          <option value="index">index.ts</option>
          <option value="readme">README.md</option>
          <option value="remote">Remote (lazy)</option>
        </lm-select>
        <lm-select id="tree-label" label="Accessible name" value="Files">
          <option value="Files">Files</option>
          <option value="Permissions">Permissions</option>
        </lm-select>
        <lm-select id="tree-expanded" label="Expand src" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="tree-disabled" label="Disabled node" value="">
          <option value="">None</option>
          <option value="readme">README.md</option>
          <option value="remote">Remote</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 22rem">
        <lm-tree id="tree-demo" selection-mode="single" value="index" label="Files">
          <lm-tree-item id="tree-src" value="src" label="src" expanded>
            <lm-tree-item value="index" label="index.ts"></lm-tree-item>
            <lm-tree-item value="styles" label="styles.css"></lm-tree-item>
          </lm-tree-item>
          <lm-tree-item value="readme" label="README.md"></lm-tree-item>
          <lm-tree-item id="tree-lazy" value="remote" label="Remote" has-children></lm-tree-item>
        </lm-tree>
      </div>
      <p id="tree-status" class="muted">Expand Remote once to append lazy children.</p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const treeDemo = document.querySelector<LmTree>('#tree-demo');
  const treeSrc = document.querySelector<LmTreeItem>('#tree-src');
  const treeLazy = document.querySelector<LmTreeItem>('#tree-lazy');
  const treeMode = document.querySelector<LmSelect>('#tree-mode');
  const treeValue = document.querySelector<LmSelect>('#tree-value');
  const treeLabel = document.querySelector<LmSelect>('#tree-label');
  const treeExpanded = document.querySelector<LmSelect>('#tree-expanded');
  const treeDisabled = document.querySelector<LmSelect>('#tree-disabled');
  const treeStatus = document.querySelector<HTMLElement>('#tree-status');
  let lazyTreeLoaded = false;

  function updateTreeDemo(): void {
    if (!treeDemo) return;
    treeDemo.selectionMode = (treeMode?.value ?? 'none') as LmTree['selectionMode'];
    treeDemo.value = treeValue?.value || '';
    treeDemo.label = treeLabel?.value || 'Files';
    if (treeSrc) treeSrc.expanded = treeExpanded?.value === 'yes';
    for (const item of treeDemo.querySelectorAll<LmTreeItem>(':scope > lm-tree-item')) {
      item.disabled = item.value === treeDisabled?.value;
    }
    if (treeStatus) {
      treeStatus.textContent = `${treeDemo.selectionMode} · value ${treeDemo.value || 'none'} · ${
        treeDemo.label
      } · src ${treeSrc?.expanded ? 'expanded' : 'collapsed'} · ${
        treeDisabled?.value ? `${treeDisabled.value} disabled` : 'no disabled node'
      }${lazyTreeLoaded ? ' · lazy children loaded' : ' · expand Remote to load children'}`;
    }
  }

  for (const select of [treeMode, treeValue, treeLabel, treeExpanded, treeDisabled]) {
    select?.addEventListener('lm-change', updateTreeDemo);
  }
  updateTreeDemo();

  treeDemo?.addEventListener('lm-change', (event) => {
    if (treeStatus) {
      const detail = (event as CustomEvent<{ values: string[] }>).detail;
      treeStatus.textContent = `selected: ${detail.values.join(', ') || 'none'}`;
    }
  });

  treeDemo?.addEventListener('lm-expand', (event) => {
    const item = (event as CustomEvent<{ item: LmTreeItem; value: string }>).detail.item;
    if (item !== treeLazy || lazyTreeLoaded) return;
    for (const label of ['report.pdf', 'notes.txt']) {
      const child = document.createElement('lm-tree-item') as LmTreeItem;
      child.value = label;
      child.label = label;
      item.append(child);
    }
    lazyTreeLoaded = true;
    updateTreeDemo();
  });
}
