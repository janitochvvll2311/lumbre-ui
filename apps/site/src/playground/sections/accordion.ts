// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/accordion';
import '@lumbre-ui/components/select';
import type { LmAccordion, LmDetails, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="accordion">
      <h2>Accordion</h2>
      <lm-accordion>
        <lm-details label="Shipping" open>
          <p>Orders ship in 2–3 business days.</p>
        </lm-details>
        <lm-details label="Returns">
          <p>Return within 30 days.</p>
        </lm-details>
        <lm-details label="Support" disabled>
          <p>Unavailable in this demo.</p>
        </lm-details>
      </lm-accordion>
    </section>

    <section class="section" data-page="accordion">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="accordion-multiple" label="Multiple" value="no">
          <option value="no">One open</option>
          <option value="yes">Several open</option>
        </lm-select>
        <lm-select id="accordion-open" label="Open item" value="shipping">
          <option value="">None</option>
          <option value="shipping">Shipping</option>
          <option value="returns">Returns</option>
        </lm-select>
        <lm-select id="accordion-disabled" label="Disabled item" value="">
          <option value="">None</option>
          <option value="support">Support</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-accordion id="accordion-demo">
          <lm-details id="details-shipping" label="Shipping" open>
            <p>Orders ship in 2–3 business days.</p>
          </lm-details>
          <lm-details id="details-returns" label="Returns">
            <p>Return within 30 days.</p>
          </lm-details>
          <lm-details id="details-support" label="Support">
            <p>Contact support for help.</p>
          </lm-details>
        </lm-accordion>
      </div>
      <p id="accordion-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const accordionDemo = document.querySelector<LmAccordion>('#accordion-demo');
  const accordionShipping = document.querySelector<LmDetails>('#details-shipping');
  const accordionReturns = document.querySelector<LmDetails>('#details-returns');
  const accordionSupport = document.querySelector<LmDetails>('#details-support');
  const accordionMultiple = document.querySelector<LmSelect>('#accordion-multiple');
  const accordionOpen = document.querySelector<LmSelect>('#accordion-open');
  const accordionDisabled = document.querySelector<LmSelect>('#accordion-disabled');
  const accordionStatus = document.querySelector<HTMLElement>('#accordion-status');

  function updateAccordionDemo(): void {
    if (!accordionDemo) return;
    accordionDemo.multiple = accordionMultiple?.value === 'yes';
    for (const [key, details] of [
      ['shipping', accordionShipping],
      ['returns', accordionReturns],
      ['support', accordionSupport],
    ] as const) {
      if (!details) continue;
      details.open = accordionOpen?.value === key;
      details.disabled = accordionDisabled?.value === key;
    }
    if (accordionStatus) {
      accordionStatus.textContent = `${accordionDemo.multiple ? 'multiple' : 'single'} · open ${
        accordionOpen?.value || 'none'
      } · disabled ${accordionDisabled?.value || 'none'}`;
    }
  }

  for (const select of [accordionMultiple, accordionOpen, accordionDisabled]) {
    select?.addEventListener('lm-change', updateAccordionDemo);
  }
  updateAccordionDemo();
}
