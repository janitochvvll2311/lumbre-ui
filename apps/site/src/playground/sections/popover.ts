// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/input';
import '@lumbre-ui/components/popover';
import '@lumbre-ui/components/select';
import type { LmPopover, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="popover">
      <h2>Popover</h2>
      <lm-popover>
        <lm-button slot="trigger" variant="outline">Filters</lm-button>
        <div class="stack">
          <lm-input label="Search" name="popover-search"></lm-input>
          <lm-button size="sm">Apply</lm-button>
        </div>
      </lm-popover>
    </section>

    <section class="section" data-page="popover">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="popover-trigger" label="Trigger" value="click">
          <option value="click">Click</option>
          <option value="manual">Manual</option>
        </lm-select>
        <lm-select id="popover-placement" label="Placement" value="bottom-start">
          <option value="bottom-start">bottom-start</option>
          <option value="top">top</option>
          <option value="right">right</option>
          <option value="left">left</option>
        </lm-select>
        <lm-select id="popover-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="popover-modal" label="Modal" value="auto">
          <option value="auto">Auto</option>
          <option value="true">Forced</option>
          <option value="false">Never</option>
        </lm-select>
        <lm-select id="popover-offset" label="Offset" value="8">
          <option value="0">0 px</option>
          <option value="8">8 px</option>
          <option value="16">16 px</option>
        </lm-select>
        <lm-select id="popover-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="popover-label" label="Accessible name" value="Filters">
          <option value="Filters">Filters</option>
          <option value="More options">More options</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-popover id="popover-config-demo">
          <lm-button slot="trigger" variant="outline">Filters</lm-button>
          <div class="fields">
            <lm-input label="Search" name="popover-config-search"></lm-input>
            <lm-button size="sm">Apply</lm-button>
          </div>
        </lm-popover>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <button id="popover-toggle" type="button">Toggle popover</button>
      </div>
      <p id="popover-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const popoverDemo = document.querySelector<LmPopover>('#popover-config-demo');
  const popoverTrigger = document.querySelector<LmSelect>('#popover-trigger');
  const popoverPlacement = document.querySelector<LmSelect>('#popover-placement');
  const popoverPresentation = document.querySelector<LmSelect>('#popover-presentation');
  const popoverModal = document.querySelector<LmSelect>('#popover-modal');
  const popoverOffset = document.querySelector<LmSelect>('#popover-offset');
  const popoverDisabled = document.querySelector<LmSelect>('#popover-disabled');
  const popoverLabel = document.querySelector<LmSelect>('#popover-label');
  const popoverStatus = document.querySelector<HTMLElement>('#popover-status');

  function updatePopoverDemo(): void {
    if (!popoverDemo) return;
    popoverDemo.trigger = (popoverTrigger?.value ?? 'click') as LmPopover['trigger'];
    popoverDemo.placement = (popoverPlacement?.value ?? 'bottom-start') as LmPopover['placement'];
    popoverDemo.presentation = (popoverPresentation?.value ?? 'auto') as LmPopover['presentation'];
    popoverDemo.modal = popoverModal?.value === 'auto' ? undefined : popoverModal?.value === 'true';
    popoverDemo.offset = Number(popoverOffset?.value || 8);
    popoverDemo.disabled = popoverDisabled?.value === 'yes';
    popoverDemo.ariaLabel = popoverLabel?.value || 'Filters';
    if (popoverStatus) {
      popoverStatus.textContent = `${popoverDemo.trigger} · ${popoverDemo.placement} · ${
        popoverDemo.presentation
      } · modal ${popoverDemo.modal === undefined ? 'auto' : popoverDemo.modal} · ${
        popoverDemo.offset
      } px · ${popoverDemo.disabled ? 'disabled' : 'enabled'} · ${popoverDemo.ariaLabel}`;
    }
  }

  for (const select of [
    popoverTrigger,
    popoverPlacement,
    popoverPresentation,
    popoverModal,
    popoverOffset,
    popoverDisabled,
    popoverLabel,
  ]) {
    select?.addEventListener('lm-change', updatePopoverDemo);
  }
  updatePopoverDemo();

  document.querySelector('#popover-toggle')?.addEventListener('click', () => {
    popoverDemo?.toggle();
  });

  popoverDemo?.addEventListener('lm-open', (event) => {
    if (popoverStatus) {
      popoverStatus.textContent = `open · ${(event as CustomEvent).detail.presentation}`;
    }
  });
  popoverDemo?.addEventListener('lm-close', (event) => {
    if (popoverStatus) {
      popoverStatus.textContent = `close · ${(event as CustomEvent).detail.presentation}`;
    }
  });
}
