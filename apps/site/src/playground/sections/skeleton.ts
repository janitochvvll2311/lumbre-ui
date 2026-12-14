// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/skeleton';
import type { LmSelect, LmSkeleton } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="skeleton">
      <h2>Skeleton</h2>
      <lm-skeleton animated lines="3"></lm-skeleton>
      <div class="row">
        <lm-skeleton variant="circle" width="2.5rem" height="2.5rem" animation="pulse"></lm-skeleton>
        <lm-skeleton count="3" direction="row" width="3rem" height="3rem" radius="1rem"></lm-skeleton>
      </div>
      <lm-skeleton
        variant="rect"
        height="6rem"
        aspect-ratio="16 / 9"
        animation="shimmer"
      ></lm-skeleton>
      <lm-skeleton label="Loading summary" count="2" last-width="40%"></lm-skeleton>
    </section>

    <section class="section" data-page="skeleton">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="skeleton-variant" label="Variant" value="text">
          <option value="text">Text</option>
          <option value="rect">Rect</option>
          <option value="circle">Circle</option>
        </lm-select>
        <lm-select id="skeleton-animation" label="Animation" value="none">
          <option value="none">None</option>
          <option value="shimmer">Shimmer</option>
          <option value="pulse">Pulse</option>
        </lm-select>
        <lm-select id="skeleton-direction" label="Direction" value="column">
          <option value="column">Column</option>
          <option value="row">Row</option>
        </lm-select>
        <lm-select id="skeleton-count" label="Count" value="3">
          <option value="1">1</option>
          <option value="3">3</option>
          <option value="5">5</option>
        </lm-select>
        <lm-select id="skeleton-size" label="Shape size" value="3rem">
          <option value="3rem">3 rem</option>
          <option value="5rem">5 rem</option>
        </lm-select>
        <lm-select id="skeleton-label" label="Accessible name" value="none">
          <option value="none">None (decorative)</option>
          <option value="Loading content">Loading content</option>
        </lm-select>
        <lm-select id="skeleton-radius" label="Radius" value="">
          <option value="">Default</option>
          <option value="1rem">1 rem</option>
          <option value="999px">Full</option>
        </lm-select>
        <lm-select id="skeleton-aspect" label="Aspect ratio" value="">
          <option value="">None</option>
          <option value="16 / 9">16 / 9</option>
          <option value="1 / 1">1 / 1</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-skeleton id="skeleton-demo" lines="3"></lm-skeleton>
      </div>
      <p id="skeleton-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const skeletonDemo = document.querySelector<LmSkeleton>('#skeleton-demo');
  const skeletonVariant = document.querySelector<LmSelect>('#skeleton-variant');
  const skeletonAnimation = document.querySelector<LmSelect>('#skeleton-animation');
  const skeletonDirection = document.querySelector<LmSelect>('#skeleton-direction');
  const skeletonCount = document.querySelector<LmSelect>('#skeleton-count');
  const skeletonSize = document.querySelector<LmSelect>('#skeleton-size');
  const skeletonLabel = document.querySelector<LmSelect>('#skeleton-label');
  const skeletonRadius = document.querySelector<LmSelect>('#skeleton-radius');
  const skeletonAspect = document.querySelector<LmSelect>('#skeleton-aspect');
  const skeletonStatus = document.querySelector<HTMLElement>('#skeleton-status');

  function updateSkeletonDemo(): void {
    if (!skeletonDemo) return;
    const variant = (skeletonVariant?.value ?? 'text') as LmSkeleton['variant'];
    const animation = (skeletonAnimation?.value ?? 'none') as LmSkeleton['animation'];
    const count = Number(skeletonCount?.value || 1);
    skeletonDemo.variant = variant;
    skeletonDemo.animation = animation;
    skeletonDemo.animated = animation === 'shimmer';
    skeletonDemo.direction = (skeletonDirection?.value ?? 'column') as LmSkeleton['direction'];
    skeletonDemo.count = count;
    skeletonDemo.lines = 1;
    skeletonDemo.width = variant === 'text' ? '' : skeletonSize?.value || '';
    skeletonDemo.height = variant === 'circle' ? skeletonSize?.value || '' : '';
    skeletonDemo.radius = skeletonRadius?.value || '';
    skeletonDemo.aspectRatio = skeletonAspect?.value || '';
    skeletonDemo.label = skeletonLabel?.value === 'none' ? '' : skeletonLabel?.value || '';
    if (skeletonStatus) {
      skeletonStatus.textContent = `${variant} · ${animation} · ${skeletonDemo.direction} · ${
        count
      } shapes · radius ${skeletonDemo.radius || 'default'} · aspect ${
        skeletonDemo.aspectRatio || 'none'
      } · ${skeletonDemo.label ? `label: ${skeletonDemo.label}` : 'decorative'}`;
    }
  }

  for (const select of [
    skeletonVariant,
    skeletonAnimation,
    skeletonDirection,
    skeletonCount,
    skeletonSize,
    skeletonLabel,
    skeletonRadius,
    skeletonAspect,
  ]) {
    select?.addEventListener('lm-change', updateSkeletonDemo);
  }
  updateSkeletonDemo();
}
