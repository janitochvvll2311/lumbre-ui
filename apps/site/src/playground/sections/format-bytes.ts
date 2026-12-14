// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/format-bytes';
import '@lumbre-ui/components/select';
import type { LmFormatBytes, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="format-bytes">
      <h2>Format bytes</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Bytes</span>
          <lm-format-bytes value="1536" display="long"></lm-format-bytes>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-bytes">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="bytes-value" label="Value" value="1536">
          <option value="1536">1536</option>
          <option value="1500">1500</option>
          <option value="1048576">1 048 576</option>
          <option value="1234567890">1 234 567 890</option>
        </lm-select>
        <lm-select id="bytes-unit" label="Unit" value="byte">
          <option value="byte">Byte</option>
          <option value="bit">Bit</option>
        </lm-select>
        <lm-select id="bytes-display" label="Display" value="short">
          <option value="short">Short</option>
          <option value="long">Long</option>
          <option value="narrow">Narrow</option>
        </lm-select>
        <lm-select id="bytes-fraction" label="Max fraction digits" value="1">
          <option value="0">0</option>
          <option value="1">1</option>
          <option value="2">2</option>
        </lm-select>
        <lm-select id="bytes-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
        </lm-select>
      </div>
      <p id="bytes-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-format-bytes id="bytes-demo" value="1536"></lm-format-bytes>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const bytesDemo = document.querySelector<LmFormatBytes>('#bytes-demo');
  const bytesValue = document.querySelector<LmSelect>('#bytes-value');
  const bytesUnit = document.querySelector<LmSelect>('#bytes-unit');
  const bytesDisplay = document.querySelector<LmSelect>('#bytes-display');
  const bytesFraction = document.querySelector<LmSelect>('#bytes-fraction');
  const bytesLocale = document.querySelector<LmSelect>('#bytes-locale');
  const bytesStatus = document.querySelector<HTMLElement>('#bytes-status');

  function updateBytesDemo(): void {
    if (!bytesDemo) return;
    bytesDemo.value = Number(bytesValue?.value || 0);
    bytesDemo.unit = (bytesUnit?.value ?? 'byte') as LmFormatBytes['unit'];
    bytesDemo.display = (bytesDisplay?.value ?? 'short') as LmFormatBytes['display'];
    bytesDemo.maximumFractionDigits = Number(bytesFraction?.value || 1);
    bytesDemo.locale = bytesLocale?.value || '';
    if (bytesStatus) {
      bytesStatus.textContent = `${bytesDemo.value} ${bytesDemo.unit} · ${bytesDemo.display} · ${
        bytesDemo.maximumFractionDigits
      } fraction digits · ${bytesDemo.locale || 'active locale'}`;
    }
  }

  for (const select of [bytesValue, bytesUnit, bytesDisplay, bytesFraction, bytesLocale]) {
    select?.addEventListener('lm-change', updateBytesDemo);
  }
  updateBytesDemo();
}
