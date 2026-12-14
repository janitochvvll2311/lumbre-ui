// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/relative-time';
import '@lumbre-ui/components/select';
import type { LmRelativeTime, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="format-relative">
      <h2>Format relative time</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Relative</span>
          <lm-relative-time date="2024-01-07T12:00:00Z"></lm-relative-time>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-relative">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="relative-date" label="Date" value="minutes">
          <option value="minutes">3 minutes ago</option>
          <option value="days">3 days ago</option>
          <option value="months">2 months ago</option>
          <option value="years">1 year ago</option>
          <option value="future">In 2 days</option>
          <option value="invalid">Invalid date</option>
        </lm-select>
        <lm-select id="relative-format" label="Format" value="long">
          <option value="long">Long</option>
          <option value="short">Short</option>
          <option value="narrow">Narrow</option>
        </lm-select>
        <lm-select id="relative-numeric" label="Numeric" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
        </lm-select>
        <lm-select id="relative-sync" label="Sync every minute" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="relative-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
        </lm-select>
      </div>
      <p id="relative-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-relative-time id="relative-demo"></lm-relative-time>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const relativeDemo = document.querySelector<LmRelativeTime>('#relative-demo');
  const relativeDate = document.querySelector<LmSelect>('#relative-date');
  const relativeFormat = document.querySelector<LmSelect>('#relative-format');
  const relativeNumeric = document.querySelector<LmSelect>('#relative-numeric');
  const relativeSync = document.querySelector<LmSelect>('#relative-sync');
  const relativeLocale = document.querySelector<LmSelect>('#relative-locale');
  const relativeStatus = document.querySelector<HTMLElement>('#relative-status');

  function relativeDateValue(key: string): string {
    const date = new Date();
    if (key === 'minutes') date.setMinutes(date.getMinutes() - 3);
    else if (key === 'days') date.setDate(date.getDate() - 3);
    else if (key === 'months') date.setMonth(date.getMonth() - 2);
    else if (key === 'years') date.setFullYear(date.getFullYear() - 1);
    else if (key === 'future') date.setDate(date.getDate() + 2);
    return key === 'invalid' ? 'not a date' : date.toISOString();
  }

  function updateRelativeDemo(): void {
    if (!relativeDemo) return;
    relativeDemo.date = relativeDateValue(relativeDate?.value ?? 'minutes');
    relativeDemo.format = (relativeFormat?.value ?? 'long') as LmRelativeTime['format'];
    relativeDemo.numeric = (relativeNumeric?.value ?? 'auto') as LmRelativeTime['numeric'];
    relativeDemo.sync = relativeSync?.value === 'yes';
    relativeDemo.locale = relativeLocale?.value || '';
    if (relativeStatus) {
      relativeStatus.textContent = `${relativeDemo.date} · ${relativeDemo.format} · ${
        relativeDemo.numeric
      } · ${relativeDemo.sync ? 'sync on' : 'sync off'} · ${relativeDemo.locale || 'active locale'}`;
    }
  }

  for (const select of [
    relativeDate,
    relativeFormat,
    relativeNumeric,
    relativeSync,
    relativeLocale,
  ]) {
    select?.addEventListener('lm-change', updateRelativeDemo);
  }
  updateRelativeDemo();
}
