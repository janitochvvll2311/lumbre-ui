// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/format-date';
import '@lumbre-ui/components/select';
import type { LmFormatDate, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="format-date">
      <h2>Format date</h2>
      <div class="fields">
        <div class="row">
          <span class="muted">Date</span>
          <lm-format-date
            date="2024-03-05T12:00:00Z"
            time-zone="UTC"
            weekday="long"
            month="long"
            day="numeric"
          ></lm-format-date>
        </div>
      </div>
    </section>

    <section class="section" data-page="format-date">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="date-value" label="Date" value="2024-03-05T12:00:00Z">
          <option value="2024-03-05T12:00:00Z">2024-03-05T12:00:00Z</option>
          <option value="2026-12-11T09:30:00Z">2026-12-11T09:30:00Z</option>
          <option value="invalid">Invalid date</option>
        </lm-select>
        <lm-select id="date-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
          <option value="de-DE">de-DE</option>
        </lm-select>
        <lm-select id="date-timezone" label="Time zone" value="UTC">
          <option value="UTC">UTC</option>
          <option value="America/New_York">America/New_York</option>
          <option value="Europe/Madrid">Europe/Madrid</option>
        </lm-select>
        <lm-select id="date-weekday" label="Weekday" value="">
          <option value="">None</option>
          <option value="short">Short</option>
          <option value="long">Long</option>
        </lm-select>
        <lm-select id="date-month" label="Month" value="numeric">
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
          <option value="short">Short</option>
          <option value="long">Long</option>
        </lm-select>
        <lm-select id="date-day" label="Day" value="numeric">
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-year" label="Year" value="numeric">
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-hour" label="Hour" value="">
          <option value="">None</option>
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-minute" label="Minute" value="">
          <option value="">None</option>
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-second" label="Second" value="">
          <option value="">None</option>
          <option value="numeric">Numeric</option>
          <option value="2-digit">2-digit</option>
        </lm-select>
        <lm-select id="date-era" label="Era" value="">
          <option value="">None</option>
          <option value="short">Short</option>
          <option value="long">Long</option>
        </lm-select>
        <lm-select id="date-hour-format" label="Hour format" value="auto">
          <option value="auto">Auto</option>
          <option value="12">12 h</option>
          <option value="24">24 h</option>
        </lm-select>
        <lm-select id="date-zone-name" label="Time zone name" value="">
          <option value="">None</option>
          <option value="short">Short</option>
          <option value="long">Long</option>
        </lm-select>
      </div>
      <p id="date-status" class="muted" style="margin-block-start: var(--lm-space-3)"></p>
      <lm-format-date id="date-demo" date="2024-03-05T12:00:00Z" time-zone="UTC"></lm-format-date>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const dateDemo = document.querySelector<LmFormatDate>('#date-demo');
  const dateValue = document.querySelector<LmSelect>('#date-value');
  const dateLocale = document.querySelector<LmSelect>('#date-locale');
  const dateTimezone = document.querySelector<LmSelect>('#date-timezone');
  const dateWeekday = document.querySelector<LmSelect>('#date-weekday');
  const dateMonth = document.querySelector<LmSelect>('#date-month');
  const dateDay = document.querySelector<LmSelect>('#date-day');
  const dateYear = document.querySelector<LmSelect>('#date-year');
  const dateHour = document.querySelector<LmSelect>('#date-hour');
  const dateMinute = document.querySelector<LmSelect>('#date-minute');
  const dateSecond = document.querySelector<LmSelect>('#date-second');
  const dateEra = document.querySelector<LmSelect>('#date-era');
  const dateHourFormat = document.querySelector<LmSelect>('#date-hour-format');
  const dateZoneName = document.querySelector<LmSelect>('#date-zone-name');
  const dateStatus = document.querySelector<HTMLElement>('#date-status');

  function updateDateDemo(): void {
    if (!dateDemo) return;
    dateDemo.date = dateValue?.value === 'invalid' ? 'not a date' : dateValue?.value || '';
    dateDemo.locale = dateLocale?.value || '';
    dateDemo.timeZone = dateTimezone?.value || '';
    dateDemo.weekday = (dateWeekday?.value ?? '') as LmFormatDate['weekday'];
    dateDemo.month = (dateMonth?.value ?? 'numeric') as LmFormatDate['month'];
    dateDemo.day = (dateDay?.value ?? 'numeric') as LmFormatDate['day'];
    dateDemo.year = (dateYear?.value ?? 'numeric') as LmFormatDate['year'];
    dateDemo.hour = (dateHour?.value ?? '') as LmFormatDate['hour'];
    dateDemo.minute = (dateMinute?.value ?? '') as LmFormatDate['minute'];
    dateDemo.second = (dateSecond?.value ?? '') as LmFormatDate['second'];
    dateDemo.era = (dateEra?.value ?? '') as LmFormatDate['era'];
    dateDemo.hourFormat = (dateHourFormat?.value ?? 'auto') as LmFormatDate['hourFormat'];
    dateDemo.timeZoneName = (dateZoneName?.value ?? '') as LmFormatDate['timeZoneName'];
    if (dateStatus) {
      dateStatus.textContent = `${dateDemo.date || 'no date'} · ${dateDemo.locale || 'active locale'} · ${
        dateDemo.timeZone || 'local zone'
      } · weekday ${dateDemo.weekday || 'none'} · era ${dateDemo.era || 'none'} · month ${
        dateDemo.month
      } · ${dateDemo.hour ? `hour ${dateDemo.hour}` : 'no hour'} · ${
        dateDemo.second ? `second ${dateDemo.second}` : 'no second'
      } · ${dateDemo.hourFormat} h · ${dateDemo.timeZoneName || 'no zone name'}`;
    }
  }

  for (const select of [
    dateValue,
    dateLocale,
    dateTimezone,
    dateWeekday,
    dateMonth,
    dateDay,
    dateYear,
    dateHour,
    dateMinute,
    dateSecond,
    dateEra,
    dateHourFormat,
    dateZoneName,
  ]) {
    select?.addEventListener('lm-change', updateDateDemo);
  }
  updateDateDemo();
}
