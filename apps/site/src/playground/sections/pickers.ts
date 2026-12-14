// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/calendar';
import '@lumbre-ui/components/color-picker';
import '@lumbre-ui/components/color-swatch';
import '@lumbre-ui/components/date-picker';
import '@lumbre-ui/components/date-range-picker';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/time-list';
import '@lumbre-ui/components/time-picker';
import '@lumbre-ui/components/timezone-list';
import '@lumbre-ui/components/timezone-picker';
import type {
  LmColorPicker,
  LmDatePicker,
  LmDateRangePicker,
  LmSelect,
  LmTimePicker,
  LmTimeZonePicker,
} from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="pickers">
      <h2>Pickers</h2>
      <div class="fields">
        <lm-date-picker
          label="Start date"
          name="start-date"
          value="2026-12-09"
          help-text="Reports use this date."
        ></lm-date-picker>
        <lm-date-picker
          label="Deadline"
          name="deadline"
          min="2026-12-01"
          max="2027-01-31"
          placeholder="Choose a deadline"
        ></lm-date-picker>
        <lm-date-picker
          label="Required date"
          name="required-date"
          required
          invalid
          error-message="Choose a date to continue."
        ></lm-date-picker>
        <lm-date-range-picker
          label="Reporting period"
          name="period"
          start="2026-12-01"
          end="2026-12-15"
          help-text="Select the first and last day of the period."
        ></lm-date-range-picker>
        <lm-time-picker
          label="Start time"
          name="start-time"
          value="09:30"
          help-text="Office hours are 9 to 17."
        ></lm-time-picker>
        <lm-time-picker
          label="Check-in"
          name="check-in"
          precision="second"
          step="5"
          min="08:00"
          max="17:30"
          value="09:30:00"
        ></lm-time-picker>
        <lm-timezone-picker
          label="Time zone"
          name="time-zone"
          value="Europe/Madrid"
          offset-at="2026-07-15T12:00:00Z"
          help-text="Used to schedule meetings across teams."
        ></lm-timezone-picker>
        <lm-timezone-picker
          label="Team zone"
          name="team-zone"
          label-format="city"
          show-offset="false"
          value="America/New_York"
        ></lm-timezone-picker>
        <lm-color-picker
          label="Brand color"
          name="brand-color"
          value="#4666e0"
          presets='["#16181d", "#4666e0", "#16a34a", "#dc2626"]'
          help-text="Used for primary actions and links."
        ></lm-color-picker>
        <lm-color-picker
          label="Overlay color"
          name="overlay-color"
          alpha
          value="#16181d80"
          format="rgb"
        ></lm-color-picker>
      </div>
      <lm-color-swatch color="#4666e0" label="Accent"></lm-color-swatch>
      <lm-calendar label="Availability" value="2026-12-09"></lm-calendar>
      <lm-time-list label="Quiet hours" value="22:00" step="30"></lm-time-list>
      <lm-timezone-list label="World clocks" value="Europe/Madrid"></lm-timezone-list>
    </section>

    <section class="section" data-page="pickers">
      <h2>Date picker</h2>
      <div class="demo-controls">
        <lm-select id="date-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="date-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="date-picker-value" label="Value" value="2026-12-09">
          <option value="">None</option>
          <option value="2026-12-09">2026-12-09</option>
          <option value="2027-01-31">2027-01-31</option>
        </lm-select>
        <lm-select id="date-picker-locale" label="Locale" value="">
          <option value="">Active locale</option>
          <option value="en-US">en-US</option>
          <option value="es-ES">es-ES</option>
        </lm-select>
        <lm-select id="date-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="date-picker-constraints" label="Constraints" value="none">
          <option value="none">None</option>
          <option value="2026-12-01|2027-01-31">2026-12-01 → 2027-01-31</option>
        </lm-select>
        <lm-select id="date-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a date">Choose a date</option>
        </lm-select>
        <lm-select id="date-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Reports must be submitted before this date.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-date-picker id="date-picker-demo" label="Start date" name="start-date"></lm-date-picker>
      </div>
      <p id="date-picker-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Date range picker</h2>
      <div class="demo-controls">
        <lm-select id="range-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="range-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="range-picker-start" label="Start" value="2026-12-01">
          <option value="">None</option>
          <option value="2026-12-01">2026-12-01</option>
          <option value="2026-12-10">2026-12-10</option>
        </lm-select>
        <lm-select id="range-picker-end" label="End" value="2026-12-15">
          <option value="">None</option>
          <option value="2026-12-15">2026-12-15</option>
          <option value="2026-12-20">2026-12-20</option>
        </lm-select>
        <lm-select id="range-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="range-picker-constraints" label="Constraints" value="none">
          <option value="none">None</option>
          <option value="2026-01-01|2026-12-31">2026-01-01 → 2026-12-31</option>
        </lm-select>
        <lm-select id="range-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a period">Choose a period</option>
        </lm-select>
        <lm-select id="range-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Billing runs once a month.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-date-range-picker
          id="range-picker-demo"
          label="Reporting period"
          name="period"
        ></lm-date-range-picker>
      </div>
      <p id="range-picker-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Time picker</h2>
      <div class="demo-controls">
        <lm-select id="time-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="time-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="time-picker-precision" label="Precision" value="minute">
          <option value="hour">Hour</option>
          <option value="minute">Minute</option>
          <option value="second">Second</option>
        </lm-select>
        <lm-select id="time-picker-step" label="Step" value="15">
          <option value="5">5 min</option>
          <option value="15">15 min</option>
          <option value="30">30 min</option>
        </lm-select>
        <lm-select id="time-picker-hour-format" label="Hour format" value="auto">
          <option value="auto">Auto</option>
          <option value="12">12 h</option>
          <option value="24">24 h</option>
        </lm-select>
        <lm-select id="time-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="time-picker-constraints" label="Constraints" value="none">
          <option value="none">None</option>
          <option value="08:00|17:30">08:00 → 17:30</option>
        </lm-select>
        <lm-select id="time-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a time">Choose a time</option>
        </lm-select>
        <lm-select id="time-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Office hours are 9 to 17.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-time-picker id="time-picker-demo" label="Start time" name="start-time"></lm-time-picker>
      </div>
      <p id="time-picker-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Time zone picker</h2>
      <div class="demo-controls">
        <lm-select id="zone-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="zone-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="zone-picker-value" label="Value" value="Europe/Madrid">
          <option value="">None</option>
          <option value="Europe/Madrid">Europe/Madrid</option>
          <option value="America/New_York">America/New_York</option>
          <option value="Asia/Tokyo">Asia/Tokyo</option>
        </lm-select>
        <lm-select id="zone-picker-label-format" label="Label format" value="full">
          <option value="full">Full</option>
          <option value="city">City</option>
        </lm-select>
        <lm-select id="zone-picker-show-offset" label="Show offset" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="zone-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="zone-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a zone">Choose a zone</option>
        </lm-select>
        <lm-select id="zone-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Used to schedule meetings across teams.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-timezone-picker
          id="zone-picker-demo"
          label="Time zone"
          name="time-zone"
        ></lm-timezone-picker>
      </div>
      <p id="zone-picker-status" class="muted"></p>

      <h2 style="margin-block-start: var(--lm-space-6)">Color picker</h2>
      <div class="demo-controls">
        <lm-select id="color-picker-presentation" label="Presentation" value="auto">
          <option value="auto">Auto</option>
          <option value="popover">Popover</option>
          <option value="sheet">Sheet</option>
        </lm-select>
        <lm-select id="color-picker-confirmation" label="Confirmation" value="auto">
          <option value="auto">Auto</option>
          <option value="always">Always</option>
          <option value="never">Never</option>
        </lm-select>
        <lm-select id="color-picker-format" label="Format" value="hex">
          <option value="hex">Hex</option>
          <option value="rgb">RGB</option>
          <option value="hsl">HSL</option>
        </lm-select>
        <lm-select id="color-picker-alpha" label="Alpha" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="color-picker-value" label="Value" value="#4666e0">
          <option value="#4666e0">#4666e0</option>
          <option value="#16a34a">#16a34a</option>
          <option value="#dc2626">#dc2626</option>
        </lm-select>
        <lm-select id="color-picker-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="required">Required</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="color-picker-placeholder" label="Placeholder" value="">
          <option value="">None</option>
          <option value="Choose a color">Choose a color</option>
        </lm-select>
        <lm-select id="color-picker-help" label="Help text" value="">
          <option value="">None</option>
          <option value="Used for primary actions and links.">Help text</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-color-picker id="color-picker-demo" label="Brand color" name="brand"></lm-color-picker>
      </div>
      <p id="color-picker-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const datePickerDemo = document.querySelector<LmDatePicker>('#date-picker-demo');
  const datePickerPresentation = document.querySelector<LmSelect>('#date-picker-presentation');
  const datePickerConfirmation = document.querySelector<LmSelect>('#date-picker-confirmation');
  const datePickerValue = document.querySelector<LmSelect>('#date-picker-value');
  const datePickerLocale = document.querySelector<LmSelect>('#date-picker-locale');
  const datePickerState = document.querySelector<LmSelect>('#date-picker-state');
  const datePickerConstraints = document.querySelector<LmSelect>('#date-picker-constraints');
  const datePickerPlaceholder = document.querySelector<LmSelect>('#date-picker-placeholder');
  const datePickerHelp = document.querySelector<LmSelect>('#date-picker-help');
  const datePickerStatus = document.querySelector<HTMLElement>('#date-picker-status');

  function updateDatePickerDemo(): void {
    if (!datePickerDemo) return;
    const state = datePickerState?.value ?? 'normal';
    const constraints = (datePickerConstraints?.value ?? 'none').split('|');
    datePickerDemo.presentation = (datePickerPresentation?.value ??
      'auto') as LmDatePicker['presentation'];
    datePickerDemo.confirmation = (datePickerConfirmation?.value ??
      'auto') as LmDatePicker['confirmation'];
    datePickerDemo.value = datePickerValue?.value || '';
    datePickerDemo.locale = datePickerLocale?.value || '';
    datePickerDemo.min = constraints.length === 2 ? constraints[0]! : '';
    datePickerDemo.max = constraints.length === 2 ? constraints[1]! : '';
    datePickerDemo.placeholder = datePickerPlaceholder?.value || '';
    datePickerDemo.helpText = datePickerHelp?.value || '';
    datePickerDemo.required = state === 'required';
    datePickerDemo.disabled = state === 'disabled';
    datePickerDemo.invalid = state === 'invalid';
    if (datePickerStatus) {
      datePickerStatus.textContent = `${datePickerDemo.presentation} · ${datePickerDemo.confirmation} · ${
        datePickerDemo.value || 'no value'
      } · ${datePickerDemo.locale || 'active locale'} · ${
        datePickerDemo.min || datePickerDemo.max
          ? `${datePickerDemo.min || '—'} → ${datePickerDemo.max || '—'}`
          : 'no constraints'
      } · ${datePickerDemo.placeholder || 'no placeholder'} · ${
        datePickerDemo.helpText ? 'help' : 'no help'
      } · ${state}`;
    }
  }

  for (const select of [
    datePickerPresentation,
    datePickerConfirmation,
    datePickerValue,
    datePickerLocale,
    datePickerState,
    datePickerConstraints,
    datePickerPlaceholder,
    datePickerHelp,
  ]) {
    select?.addEventListener('lm-change', updateDatePickerDemo);
  }
  updateDatePickerDemo();

  const rangePickerDemo = document.querySelector<LmDateRangePicker>('#range-picker-demo');
  const rangePickerPresentation = document.querySelector<LmSelect>('#range-picker-presentation');
  const rangePickerConfirmation = document.querySelector<LmSelect>('#range-picker-confirmation');
  const rangePickerStart = document.querySelector<LmSelect>('#range-picker-start');
  const rangePickerEnd = document.querySelector<LmSelect>('#range-picker-end');
  const rangePickerState = document.querySelector<LmSelect>('#range-picker-state');
  const rangePickerConstraints = document.querySelector<LmSelect>('#range-picker-constraints');
  const rangePickerPlaceholder = document.querySelector<LmSelect>('#range-picker-placeholder');
  const rangePickerHelp = document.querySelector<LmSelect>('#range-picker-help');
  const rangePickerStatus = document.querySelector<HTMLElement>('#range-picker-status');

  function updateRangePickerDemo(): void {
    if (!rangePickerDemo) return;
    const state = rangePickerState?.value ?? 'normal';
    const constraints = (rangePickerConstraints?.value ?? 'none').split('|');
    rangePickerDemo.presentation = (rangePickerPresentation?.value ??
      'auto') as LmDateRangePicker['presentation'];
    rangePickerDemo.confirmation = (rangePickerConfirmation?.value ??
      'auto') as LmDateRangePicker['confirmation'];
    rangePickerDemo.start = rangePickerStart?.value || '';
    rangePickerDemo.end = rangePickerEnd?.value || '';
    rangePickerDemo.min = constraints.length === 2 ? constraints[0]! : '';
    rangePickerDemo.max = constraints.length === 2 ? constraints[1]! : '';
    rangePickerDemo.placeholder = rangePickerPlaceholder?.value || '';
    rangePickerDemo.helpText = rangePickerHelp?.value || '';
    rangePickerDemo.required = state === 'required';
    rangePickerDemo.disabled = state === 'disabled';
    rangePickerDemo.invalid = state === 'invalid';
    if (rangePickerStatus) {
      rangePickerStatus.textContent = `${rangePickerDemo.presentation} · ${
        rangePickerDemo.confirmation
      } · ${rangePickerDemo.start || '—'} → ${rangePickerDemo.end || '—'} · ${
        rangePickerDemo.min || rangePickerDemo.max
          ? `${rangePickerDemo.min || '—'} → ${rangePickerDemo.max || '—'}`
          : 'no constraints'
      } · ${rangePickerDemo.placeholder || 'no placeholder'} · ${
        rangePickerDemo.helpText ? 'help' : 'no help'
      } · ${state}`;
    }
  }

  for (const select of [
    rangePickerPresentation,
    rangePickerConfirmation,
    rangePickerStart,
    rangePickerEnd,
    rangePickerState,
    rangePickerConstraints,
    rangePickerPlaceholder,
    rangePickerHelp,
  ]) {
    select?.addEventListener('lm-change', updateRangePickerDemo);
  }
  updateRangePickerDemo();

  const timePickerDemo = document.querySelector<LmTimePicker>('#time-picker-demo');
  const timePickerPresentation = document.querySelector<LmSelect>('#time-picker-presentation');
  const timePickerConfirmation = document.querySelector<LmSelect>('#time-picker-confirmation');
  const timePickerPrecision = document.querySelector<LmSelect>('#time-picker-precision');
  const timePickerStep = document.querySelector<LmSelect>('#time-picker-step');
  const timePickerHourFormat = document.querySelector<LmSelect>('#time-picker-hour-format');
  const timePickerState = document.querySelector<LmSelect>('#time-picker-state');
  const timePickerConstraints = document.querySelector<LmSelect>('#time-picker-constraints');
  const timePickerPlaceholder = document.querySelector<LmSelect>('#time-picker-placeholder');
  const timePickerHelp = document.querySelector<LmSelect>('#time-picker-help');
  const timePickerStatus = document.querySelector<HTMLElement>('#time-picker-status');

  function updateTimePickerDemo(): void {
    if (!timePickerDemo) return;
    const state = timePickerState?.value ?? 'normal';
    const precision = (timePickerPrecision?.value ?? 'minute') as LmTimePicker['precision'];
    const constraints = (timePickerConstraints?.value ?? 'none').split('|');
    timePickerDemo.presentation = (timePickerPresentation?.value ??
      'auto') as LmTimePicker['presentation'];
    timePickerDemo.confirmation = (timePickerConfirmation?.value ??
      'auto') as LmTimePicker['confirmation'];
    timePickerDemo.precision = precision;
    timePickerDemo.step = Number(timePickerStep?.value || 15);
    timePickerDemo.hourFormat = (timePickerHourFormat?.value ??
      'auto') as LmTimePicker['hourFormat'];
    timePickerDemo.min = constraints.length === 2 ? constraints[0]! : '';
    timePickerDemo.max = constraints.length === 2 ? constraints[1]! : '';
    timePickerDemo.placeholder = timePickerPlaceholder?.value || '';
    timePickerDemo.helpText = timePickerHelp?.value || '';
    if (!timePickerDemo.value) {
      timePickerDemo.value = precision === 'second' ? '09:30:00' : '09:30';
    }
    timePickerDemo.required = state === 'required';
    timePickerDemo.disabled = state === 'disabled';
    timePickerDemo.invalid = state === 'invalid';
    if (timePickerStatus) {
      timePickerStatus.textContent = `${timePickerDemo.presentation} · ${
        timePickerDemo.confirmation
      } · ${precision} · step ${timePickerDemo.step} · ${
        timePickerDemo.hourFormat
      } h · ${timePickerDemo.min || timePickerDemo.max ? `${timePickerDemo.min || '—'} → ${timePickerDemo.max || '—'}` : 'no constraints'} · ${
        timePickerDemo.placeholder || 'no placeholder'
      } · ${timePickerDemo.helpText ? 'help' : 'no help'} · ${timePickerDemo.value} · ${state}`;
    }
  }

  for (const select of [
    timePickerPresentation,
    timePickerConfirmation,
    timePickerPrecision,
    timePickerStep,
    timePickerHourFormat,
    timePickerState,
    timePickerConstraints,
    timePickerPlaceholder,
    timePickerHelp,
  ]) {
    select?.addEventListener('lm-change', updateTimePickerDemo);
  }
  updateTimePickerDemo();

  const zonePickerDemo = document.querySelector<LmTimeZonePicker>('#zone-picker-demo');
  const zonePickerPresentation = document.querySelector<LmSelect>('#zone-picker-presentation');
  const zonePickerConfirmation = document.querySelector<LmSelect>('#zone-picker-confirmation');
  const zonePickerValue = document.querySelector<LmSelect>('#zone-picker-value');
  const zonePickerLabelFormat = document.querySelector<LmSelect>('#zone-picker-label-format');
  const zonePickerShowOffset = document.querySelector<LmSelect>('#zone-picker-show-offset');
  const zonePickerState = document.querySelector<LmSelect>('#zone-picker-state');
  const zonePickerPlaceholder = document.querySelector<LmSelect>('#zone-picker-placeholder');
  const zonePickerHelp = document.querySelector<LmSelect>('#zone-picker-help');
  const zonePickerStatus = document.querySelector<HTMLElement>('#zone-picker-status');

  function updateZonePickerDemo(): void {
    if (!zonePickerDemo) return;
    const state = zonePickerState?.value ?? 'normal';
    zonePickerDemo.presentation = (zonePickerPresentation?.value ??
      'auto') as LmTimeZonePicker['presentation'];
    zonePickerDemo.confirmation = (zonePickerConfirmation?.value ??
      'auto') as LmTimeZonePicker['confirmation'];
    zonePickerDemo.value = zonePickerValue?.value || '';
    zonePickerDemo.labelFormat = (zonePickerLabelFormat?.value ??
      'full') as LmTimeZonePicker['labelFormat'];
    zonePickerDemo.showOffset = zonePickerShowOffset?.value === 'yes';
    zonePickerDemo.placeholder = zonePickerPlaceholder?.value || '';
    zonePickerDemo.helpText = zonePickerHelp?.value || '';
    zonePickerDemo.required = state === 'required';
    zonePickerDemo.disabled = state === 'disabled';
    zonePickerDemo.invalid = state === 'invalid';
    if (zonePickerStatus) {
      zonePickerStatus.textContent = `${zonePickerDemo.presentation} · ${
        zonePickerDemo.confirmation
      } · ${zonePickerDemo.value || 'no zone'} · ${zonePickerDemo.labelFormat} · ${
        zonePickerDemo.showOffset ? 'offset shown' : 'no offset'
      } · ${zonePickerDemo.placeholder || 'no placeholder'} · ${
        zonePickerDemo.helpText ? 'help' : 'no help'
      } · ${state}`;
    }
  }

  for (const select of [
    zonePickerPresentation,
    zonePickerConfirmation,
    zonePickerValue,
    zonePickerLabelFormat,
    zonePickerShowOffset,
    zonePickerState,
    zonePickerPlaceholder,
    zonePickerHelp,
  ]) {
    select?.addEventListener('lm-change', updateZonePickerDemo);
  }
  updateZonePickerDemo();

  const colorPickerDemo = document.querySelector<LmColorPicker>('#color-picker-demo');
  const colorPickerPresentation = document.querySelector<LmSelect>('#color-picker-presentation');
  const colorPickerConfirmation = document.querySelector<LmSelect>('#color-picker-confirmation');
  const colorPickerFormat = document.querySelector<LmSelect>('#color-picker-format');
  const colorPickerAlpha = document.querySelector<LmSelect>('#color-picker-alpha');
  const colorPickerValue = document.querySelector<LmSelect>('#color-picker-value');
  const colorPickerState = document.querySelector<LmSelect>('#color-picker-state');
  const colorPickerPlaceholder = document.querySelector<LmSelect>('#color-picker-placeholder');
  const colorPickerHelp = document.querySelector<LmSelect>('#color-picker-help');
  const colorPickerStatus = document.querySelector<HTMLElement>('#color-picker-status');
  let colorStatusVersion = 0;

  function updateColorPickerDemo(): void {
    if (!colorPickerDemo) return;
    const state = colorPickerState?.value ?? 'normal';
    colorPickerDemo.presentation = (colorPickerPresentation?.value ??
      'auto') as LmColorPicker['presentation'];
    colorPickerDemo.confirmation = (colorPickerConfirmation?.value ??
      'auto') as LmColorPicker['confirmation'];
    colorPickerDemo.format = (colorPickerFormat?.value ?? 'hex') as LmColorPicker['format'];
    colorPickerDemo.alpha = colorPickerAlpha?.value === 'yes';
    colorPickerDemo.value = colorPickerValue?.value || '';
    colorPickerDemo.presets = ['#16181d', '#4666e0', '#16a34a', '#dc2626'];
    colorPickerDemo.placeholder = colorPickerPlaceholder?.value || '';
    colorPickerDemo.helpText = colorPickerHelp?.value || '';
    colorPickerDemo.required = state === 'required';
    colorPickerDemo.disabled = state === 'disabled';
    colorPickerDemo.invalid = state === 'invalid';
    const version = ++colorStatusVersion;
    void colorPickerDemo.updateComplete.then(() => {
      if (!colorPickerStatus || version !== colorStatusVersion) return;
      colorPickerStatus.textContent = `${colorPickerDemo.presentation} · ${
        colorPickerDemo.confirmation
      } · ${colorPickerDemo.format} · ${colorPickerDemo.alpha ? 'alpha' : 'opaque'} · ${
        colorPickerDemo.value || 'no color'
      } · ${colorPickerDemo.placeholder || 'no placeholder'} · ${
        colorPickerDemo.helpText ? 'help' : 'no help'
      } · ${state}`;
    });
  }

  for (const select of [
    colorPickerPresentation,
    colorPickerConfirmation,
    colorPickerFormat,
    colorPickerAlpha,
    colorPickerValue,
    colorPickerState,
    colorPickerPlaceholder,
    colorPickerHelp,
  ]) {
    select?.addEventListener('lm-change', updateColorPickerDemo);
  }
  updateColorPickerDemo();
}
