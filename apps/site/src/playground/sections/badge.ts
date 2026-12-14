// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/badge';
import '@lumbre-ui/components/select';
import type { LmBadge, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="badge">
      <h2>Badge</h2>
      <div class="demo-controls">
        <lm-select id="badge-tone" label="Tone" value="success">
          <option value="neutral">Neutral</option>
          <option value="primary">Primary</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="badge-variant" label="Variant" value="soft">
          <option value="solid">Solid</option>
          <option value="soft">Soft</option>
          <option value="outline">Outline</option>
        </lm-select>
        <lm-select id="badge-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="badge-pill" label="Pill" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="badge-content" label="Content" value="Active">
          <option value="New">New</option>
          <option value="Active">Active</option>
          <option value="3 failed">3 failed</option>
          <option value="Long status label">Long status label</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-badge id="badge-demo" tone="success">Active</lm-badge>
        <span id="badge-status" class="muted"></span>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-4)">
        <lm-badge>Neutral</lm-badge>
        <lm-badge tone="primary">Primary</lm-badge>
        <lm-badge tone="success">Active</lm-badge>
        <lm-badge tone="warning">Review</lm-badge>
        <lm-badge tone="danger">Failed</lm-badge>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-badge variant="solid">Solid</lm-badge>
        <lm-badge variant="outline">Outline</lm-badge>
        <lm-badge size="sm">Small</lm-badge>
        <lm-badge size="lg" pill>Pill</lm-badge>
      </div>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const badgeDemo = document.querySelector<LmBadge>('#badge-demo');
  const badgeTone = document.querySelector<LmSelect>('#badge-tone');
  const badgeVariant = document.querySelector<LmSelect>('#badge-variant');
  const badgeSize = document.querySelector<LmSelect>('#badge-size');
  const badgePill = document.querySelector<LmSelect>('#badge-pill');
  const badgeContent = document.querySelector<LmSelect>('#badge-content');
  const badgeStatus = document.querySelector<HTMLElement>('#badge-status');

  function updateBadgeDemo(): void {
    if (!badgeDemo) return;
    badgeDemo.tone = (badgeTone?.value ?? 'neutral') as LmBadge['tone'];
    badgeDemo.variant = (badgeVariant?.value ?? 'soft') as LmBadge['variant'];
    badgeDemo.size = (badgeSize?.value ?? 'md') as LmBadge['size'];
    badgeDemo.pill = badgePill?.value === 'yes';
    badgeDemo.textContent = badgeContent?.value || 'New';
    if (badgeStatus) {
      badgeStatus.textContent = `${badgeDemo.tone} · ${badgeDemo.variant} · ${badgeDemo.size} · ${
        badgeDemo.pill ? 'pill' : 'rect'
      }`;
    }
  }

  for (const select of [badgeTone, badgeVariant, badgeSize, badgePill, badgeContent]) {
    select?.addEventListener('lm-change', updateBadgeDemo);
  }
  updateBadgeDemo();
}
