// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/scrollbar';
import '@lumbre-ui/components/select';
import type { LmScrollbar, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="scrollbar">
      <h2>Scrollbar</h2>
      <div class="demo-controls">
        <lm-select id="scrollbar-label" label="Label" value="Activity log">
          <option value="Activity log">Activity log</option>
          <option value="none">None (decorative region)</option>
        </lm-select>
        <lm-select id="scrollbar-focusable" label="Focusable" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="scrollbar-width" label="Firefox width" value="auto">
          <option value="auto">Auto</option>
          <option value="thin">Thin</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="scrollbar-gutter" label="Gutter" value="stable">
          <option value="auto">Auto</option>
          <option value="stable">Stable</option>
          <option value="both-edges">Both edges</option>
        </lm-select>
        <lm-select id="scrollbar-size" label="Chromium/WebKit size" value="0.5rem">
          <option value="0.25rem">Small</option>
          <option value="0.5rem">Medium</option>
          <option value="0.75rem">Large</option>
        </lm-select>
        <lm-select id="scrollbar-overscroll" label="Overscroll" value="auto">
          <option value="auto">Auto</option>
          <option value="contain">Contain</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <p id="scrollbar-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-scrollbar id="scrollbar-demo" label="Activity log" class="scroll-demo" style="max-block-size: 10rem">
        <p>Entry 1 · Build finished</p>
        <p>Entry 2 · Deployment queued</p>
        <p>Entry 3 · Tests passed</p>
        <p>Entry 4 · Review requested</p>
        <p>Entry 5 · Merge prepared</p>
        <p>Entry 6 · Cache warmed</p>
        <p>Entry 7 · Release published</p>
        <p>Entry 8 · Health check ok</p>
        <p>Entry 9 · Backup completed</p>
        <p>Entry 10 · Snapshot stored</p>
        <p>Entry 11 · Logs rotated</p>
        <p>Entry 12 · Session closed</p>
      </lm-scrollbar>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const scrollDemo = document.querySelector<LmScrollbar>('#scrollbar-demo');
  const scrollLabel = document.querySelector<LmSelect>('#scrollbar-label');
  const scrollFocusable = document.querySelector<LmSelect>('#scrollbar-focusable');
  const scrollWidth = document.querySelector<LmSelect>('#scrollbar-width');
  const scrollGutter = document.querySelector<LmSelect>('#scrollbar-gutter');
  const scrollSize = document.querySelector<LmSelect>('#scrollbar-size');
  const scrollOverscroll = document.querySelector<LmSelect>('#scrollbar-overscroll');
  const scrollStatus = document.querySelector<HTMLElement>('#scrollbar-status');

  function updateScrollbarDemo(): void {
    if (!scrollDemo) return;
    const label = scrollLabel?.value && scrollLabel.value !== 'none' ? scrollLabel.value : '';
    const focusable = scrollFocusable?.value !== 'no';
    const width = scrollWidth?.value || 'auto';
    const gutter = scrollGutter?.value || 'auto';
    const size = scrollSize?.value || '0.5rem';
    const overscroll = scrollOverscroll?.value || 'auto';
    scrollDemo.label = label;
    scrollDemo.focusable = focusable;
    scrollDemo.style.setProperty('--lm-scrollbar-width', width);
    scrollDemo.style.setProperty('--lm-scrollbar-gutter', gutter);
    scrollDemo.style.setProperty('--lm-scrollbar-size', size);
    scrollDemo.style.setProperty('--lm-scrollbar-overscroll', overscroll);
    if (scrollStatus) {
      scrollStatus.textContent = `${label || 'no label'} · ${
        focusable ? 'focusable' : 'not focusable'
      } · width ${width} · gutter ${gutter} · size ${size} · overscroll ${overscroll}`;
    }
  }

  for (const select of [
    scrollLabel,
    scrollFocusable,
    scrollWidth,
    scrollGutter,
    scrollSize,
    scrollOverscroll,
  ]) {
    select?.addEventListener('lm-change', updateScrollbarDemo);
  }
  updateScrollbarDemo();
}
