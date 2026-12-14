// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/format-number';
import '@lumbre-ui/components/select';
import type { LmFormatNumber, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="format-number">
      <h2>Format number</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Number</span>
          <lm-format-number value="1234.5"></lm-format-number>
        </div>
        <div class="row">
          <span class="muted">Currency</span>
          <lm-format-number value="12.5" type="currency" currency="EUR"></lm-format-number>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-number">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="number-value" label="Value" value="1234.5">
          <option value="1234.5">1234.5</option>
          <option value="12.5">12.5</option>
          <option value="0.25">0.25</option>
          <option value="1234567.891">1234567.891</option>
        </lm-select>
        <lm-select id="number-type" label="Type" value="decimal">
          <option value="decimal">Decimal</option>
          <option value="percent">Percent</option>
          <option value="currency">Currency</option>
        </lm-select>
        <lm-select id="number-currency" label="Currency" value="EUR">
          <option value="EUR">EUR</option>
          <option value="USD">USD</option>
          <option value="JPY">JPY</option>
        </lm-select>
        <lm-select id="number-currency-display" label="Currency display" value="symbol">
          <option value="symbol">Symbol</option>
          <option value="narrowSymbol">Narrow symbol</option>
          <option value="code">Code</option>
          <option value="name">Name</option>
        </lm-select>
        <lm-select id="number-fraction" label="Fraction digits" value="">
          <option value="">Locale default</option>
          <option value="0">0</option>
          <option value="2">2</option>
          <option value="3">3</option>
        </lm-select>
        <lm-select id="number-grouping" label="Grouping" value="yes">
          <option value="yes">Grouped</option>
          <option value="no">No grouping</option>
        </lm-select>
        <lm-select id="number-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
          <option value="de-DE">de-DE</option>
        </lm-select>
        <lm-select id="number-min-integer" label="Min integer digits" value="">
          <option value="">Locale default</option>
          <option value="2">2</option>
          <option value="4">4</option>
        </lm-select>
      </div>
      <p id="number-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-format-number id="number-demo" value="1234.5"></lm-format-number>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const numberDemo = document.querySelector<LmFormatNumber>('#number-demo');
  const numberValue = document.querySelector<LmSelect>('#number-value');
  const numberType = document.querySelector<LmSelect>('#number-type');
  const numberCurrency = document.querySelector<LmSelect>('#number-currency');
  const numberCurrencyDisplay = document.querySelector<LmSelect>('#number-currency-display');
  const numberFraction = document.querySelector<LmSelect>('#number-fraction');
  const numberGrouping = document.querySelector<LmSelect>('#number-grouping');
  const numberLocale = document.querySelector<LmSelect>('#number-locale');
  const numberMinInteger = document.querySelector<LmSelect>('#number-min-integer');
  const numberStatus = document.querySelector<HTMLElement>('#number-status');

  function updateNumberDemo(): void {
    if (!numberDemo) return;
    const type = (numberType?.value ?? 'decimal') as LmFormatNumber['type'];
    const fraction = numberFraction?.value ? Number(numberFraction.value) : Number.NaN;
    numberDemo.value = Number(numberValue?.value || 0);
    numberDemo.type = type;
    numberDemo.currency = type === 'currency' ? numberCurrency?.value || 'EUR' : '';
    numberDemo.currencyDisplay = (numberCurrencyDisplay?.value ??
      'symbol') as LmFormatNumber['currencyDisplay'];
    numberDemo.minimumFractionDigits = fraction;
    numberDemo.maximumFractionDigits = fraction;
    numberDemo.minimumIntegerDigits = numberMinInteger?.value
      ? Number(numberMinInteger.value)
      : Number.NaN;
    numberDemo.noGrouping = numberGrouping?.value === 'no';
    numberDemo.locale = numberLocale?.value || '';
    if (numberStatus) {
      numberStatus.textContent = `${numberDemo.type} · ${
        numberDemo.currency || 'no currency'
      } · ${numberDemo.currencyDisplay} · ${
        Number.isFinite(fraction) ? `${fraction} fraction digits` : 'locale fraction digits'
      } · min integer ${Number.isFinite(numberDemo.minimumIntegerDigits) ? numberDemo.minimumIntegerDigits : 'locale'} · ${
        numberDemo.noGrouping ? 'no grouping' : 'grouped'
      } · ${numberDemo.locale || 'active locale'}`;
    }
  }

  for (const select of [
    numberValue,
    numberType,
    numberCurrency,
    numberCurrencyDisplay,
    numberFraction,
    numberGrouping,
    numberLocale,
    numberMinInteger,
  ]) {
    select?.addEventListener('lm-change', updateNumberDemo);
  }
  updateNumberDemo();
}
