// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/tooltip';
import type { LmSelect, LmTooltip } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="tooltip">
      <h2>Tooltip</h2>
      <div class="row">
        <lm-tooltip content="Copies the link">
          <lm-button variant="ghost">Copy</lm-button>
        </lm-tooltip>
        <lm-tooltip content="Saved at 10:42" placement="bottom" open-delay="300">
          <lm-button variant="outline">Status</lm-button>
        </lm-tooltip>
        <lm-tooltip content="More information" trigger="click">
          <lm-button variant="ghost">Info</lm-button>
        </lm-tooltip>
        <lm-tooltip placement="right">
          <lm-button variant="plain">Rich</lm-button>
          <span slot="content"><strong>Saved</strong> at 10:42</span>
        </lm-tooltip>
      </div>
    </section>

    <section class="section" data-page="tooltip">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="tooltip-content" label="Content" value="Copies the link">
          <option value="Copies the link">Copies the link</option>
          <option value="Saved at 10:42">Saved at 10:42</option>
        </lm-select>
        <lm-select id="tooltip-trigger" label="Trigger" value="hover">
          <option value="hover">Hover</option>
          <option value="focus">Focus</option>
          <option value="click">Click</option>
          <option value="manual">Manual</option>
        </lm-select>
        <lm-select id="tooltip-placement" label="Placement" value="top">
          <option value="top">Top</option>
          <option value="bottom">Bottom</option>
          <option value="right">Right</option>
          <option value="left">Left</option>
        </lm-select>
        <lm-select id="tooltip-open-delay" label="Open delay" value="150">
          <option value="0">0 ms</option>
          <option value="150">150 ms</option>
          <option value="300">300 ms</option>
        </lm-select>
        <lm-select id="tooltip-close-delay" label="Close delay" value="100">
          <option value="0">0 ms</option>
          <option value="100">100 ms</option>
          <option value="300">300 ms</option>
        </lm-select>
        <lm-select id="tooltip-disabled" label="Disabled" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="tooltip-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-tooltip id="tooltip-config-demo" content="Copies the link">
          <lm-button variant="ghost">Copy</lm-button>
        </lm-tooltip>
      </div>
      <p id="tooltip-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const tooltipDemo = document.querySelector<LmTooltip>('#tooltip-config-demo');
  const tooltipContent = document.querySelector<LmSelect>('#tooltip-content');
  const tooltipTrigger = document.querySelector<LmSelect>('#tooltip-trigger');
  const tooltipPlacement = document.querySelector<LmSelect>('#tooltip-placement');
  const tooltipOpenDelay = document.querySelector<LmSelect>('#tooltip-open-delay');
  const tooltipCloseDelay = document.querySelector<LmSelect>('#tooltip-close-delay');
  const tooltipDisabled = document.querySelector<LmSelect>('#tooltip-disabled');
  const tooltipOpen = document.querySelector<LmSelect>('#tooltip-open');
  const tooltipStatus = document.querySelector<HTMLElement>('#tooltip-status');

  function updateTooltipDemo(): void {
    if (!tooltipDemo) return;
    tooltipDemo.content = tooltipContent?.value || '';
    tooltipDemo.trigger = (tooltipTrigger?.value ?? 'hover') as LmTooltip['trigger'];
    tooltipDemo.placement = (tooltipPlacement?.value ?? 'top') as LmTooltip['placement'];
    tooltipDemo.openDelay = Number(tooltipOpenDelay?.value || 150);
    tooltipDemo.closeDelay = Number(tooltipCloseDelay?.value || 100);
    tooltipDemo.disabled = tooltipDisabled?.value === 'yes';
    const shouldOpen = tooltipOpen?.value === 'yes';
    if (shouldOpen && !tooltipDemo.open) tooltipDemo.show();
    else if (!shouldOpen && tooltipDemo.open) tooltipDemo.hide();
    if (tooltipStatus && !tooltipDemo.open) {
      tooltipStatus.textContent = `${tooltipDemo.content} · ${tooltipDemo.trigger} · ${
        tooltipDemo.placement
      } · ${tooltipDemo.openDelay}/${tooltipDemo.closeDelay} ms · ${
        tooltipDemo.disabled ? 'disabled' : 'enabled'
      } · closed`;
    }
  }

  for (const select of [
    tooltipContent,
    tooltipTrigger,
    tooltipPlacement,
    tooltipOpenDelay,
    tooltipCloseDelay,
    tooltipDisabled,
    tooltipOpen,
  ]) {
    select?.addEventListener('lm-change', updateTooltipDemo);
  }
  updateTooltipDemo();

  tooltipDemo?.addEventListener('lm-open', () => {
    if (tooltipOpen) tooltipOpen.value = 'yes';
    if (tooltipStatus) tooltipStatus.textContent = `open · ${tooltipDemo.content}`;
  });
  tooltipDemo?.addEventListener('lm-close', () => {
    if (tooltipOpen) tooltipOpen.value = 'no';
    if (tooltipStatus) tooltipStatus.textContent = `close · ${tooltipDemo.content}`;
  });
}
