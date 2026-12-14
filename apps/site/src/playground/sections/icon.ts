// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/icon';
import '@lumbre-ui/components/select';
import type { LmIcon, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="icon">
      <h2>Icon</h2>
      <div class="demo-controls">
        <lm-select id="icon-name" label="Name" value="search">
          <option value="search">search</option>
          <option value="check">check</option>
          <option value="chevron-down">chevron-down</option>
          <option value="chevron-left">chevron-left</option>
          <option value="chevron-right">chevron-right</option>
          <option value="plus">plus</option>
          <option value="x">x</option>
        </lm-select>
        <lm-select id="icon-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="icon-flip" label="Flip" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="icon-label" label="Accessible name" value="auto">
          <option value="auto">Icon name</option>
          <option value="none">None (decorative)</option>
          <option value="custom">Custom: Search</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-icon id="icon-demo" name="search" size="md" label="Search"></lm-icon>
        <span id="icon-status" class="muted"></span>
      </div>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const iconDemo = document.querySelector<LmIcon>('#icon-demo');
  const iconName = document.querySelector<LmSelect>('#icon-name');
  const iconSize = document.querySelector<LmSelect>('#icon-size');
  const iconFlip = document.querySelector<LmSelect>('#icon-flip');
  const iconLabel = document.querySelector<LmSelect>('#icon-label');
  const iconStatus = document.querySelector<HTMLElement>('#icon-status');

  function updateIconDemo(): void {
    if (!iconDemo) return;
    const name = iconName?.value || 'search';
    const labelMode = iconLabel?.value ?? 'auto';
    iconDemo.name = name;
    iconDemo.size = (iconSize?.value ?? 'md') as LmIcon['size'];
    iconDemo.flip = iconFlip?.value === 'yes';
    iconDemo.label = labelMode === 'none' ? '' : labelMode === 'custom' ? 'Search' : name;
    if (iconStatus) {
      iconStatus.textContent = `${name} · ${iconDemo.size} · ${
        iconDemo.flip ? 'flipped' : 'normal'
      } · ${iconDemo.label ? `label: ${iconDemo.label}` : 'decorative'}`;
    }
  }

  for (const select of [iconName, iconSize, iconFlip, iconLabel]) {
    select?.addEventListener('lm-change', updateIconDemo);
  }
  updateIconDemo();
}
