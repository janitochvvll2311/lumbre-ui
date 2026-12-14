// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/badge';
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/card';
import '@lumbre-ui/components/grid';
import '@lumbre-ui/components/select';
import type { LmCard, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="card">
      <h2>Card</h2>
      <lm-grid min="16rem" gap="md">
        <lm-card>
          <h3 slot="header">Account</h3>
          <p>Signed in as Ada Lovelace.</p>
          <lm-badge slot="footer" tone="success">Active</lm-badge>
        </lm-card>
        <lm-card variant="elevated">
          <div slot="media" class="card-media"></div>
          <h3 slot="header">Weekend trail</h3>
          <p>12 km, moderate difficulty.</p>
          <lm-button slot="footer" size="sm" variant="outline">Open</lm-button>
        </lm-card>
        <lm-card variant="filled">
          <h3 slot="header">Filled surface</h3>
          <p>Uses the sunken surface token.</p>
        </lm-card>
      </lm-grid>
    </section>

    <section class="section" data-page="card">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="card-variant" label="Variant" value="default">
          <option value="default">Default</option>
          <option value="elevated">Elevated</option>
          <option value="filled">Filled</option>
        </lm-select>
        <lm-select id="card-media" label="Media slot" value="none">
          <option value="none">None</option>
          <option value="image">Gradient</option>
        </lm-select>
        <lm-select id="card-header" label="Header slot" value="Account">
          <option value="Account">Account</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="card-footer" label="Footer slot" value="Active badge">
          <option value="Active badge">Badge</option>
          <option value="none">None</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 24rem">
        <lm-card id="card-demo"><p>Signed in as Ada Lovelace.</p></lm-card>
      </div>
      <p id="card-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const cardDemo = document.querySelector<LmCard>('#card-demo');
  const cardVariant = document.querySelector<LmSelect>('#card-variant');
  const cardMedia = document.querySelector<LmSelect>('#card-media');
  const cardHeader = document.querySelector<LmSelect>('#card-header');
  const cardFooter = document.querySelector<LmSelect>('#card-footer');
  const cardStatus = document.querySelector<HTMLElement>('#card-status');

  function updateCardDemo(): void {
    if (!cardDemo) return;
    cardDemo.variant = (cardVariant?.value ?? 'default') as LmCard['variant'];
    cardDemo.querySelectorAll(':scope > [slot]').forEach((node) => node.remove());
    if (cardMedia?.value === 'image') {
      const media = document.createElement('div');
      media.slot = 'media';
      media.className = 'card-media';
      cardDemo.append(media);
    }
    if (cardHeader?.value && cardHeader.value !== 'none') {
      const heading = document.createElement('h3');
      heading.slot = 'header';
      heading.textContent = cardHeader.value;
      cardDemo.append(heading);
    }
    if (cardFooter?.value && cardFooter.value !== 'none') {
      const badge = document.createElement('lm-badge');
      badge.slot = 'footer';
      badge.textContent = cardFooter.value;
      cardDemo.append(badge);
    }
    if (cardStatus) {
      cardStatus.textContent = `${cardDemo.variant} · ${cardMedia?.value === 'image' ? 'media' : 'no media'} · ${
        cardHeader?.value && cardHeader.value !== 'none' ? 'header' : 'no header'
      } · ${cardFooter?.value && cardFooter.value !== 'none' ? 'footer' : 'no footer'}`;
    }
  }

  for (const select of [cardVariant, cardMedia, cardHeader, cardFooter]) {
    select?.addEventListener('lm-change', updateCardDemo);
  }
  updateCardDemo();
}
