// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/slider';
import type { LmSelect, LmSlider } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="slider">
      <h2>Slider</h2>
      <div class="fields">
        <lm-slider label="Volume" name="volume" value="40"></lm-slider>
        <lm-slider
          label="Volume"
          name="volume-help"
          min="0"
          max="11"
          step="1"
          value="7"
          help-text="Applies to the current output."
        ></lm-slider>
        <lm-slider
          label="Quality"
          name="quality"
          min="0"
          max="100"
          levels="10"
          value="40"
          help-text="Ten fixed increments."
        ></lm-slider>
        <lm-slider
          label="Zoom"
          name="zoom"
          min="0"
          max="100"
          step="any"
          value="37"
          show-value
          sticky-points="0:2, 50:4, 100:2"
          sticky-threshold="1"
          help-text="Continuous movement with sticky control points at 0, 50 and 100."
        ></lm-slider>
        <lm-slider label="Progress" name="progress" value="60" disabled></lm-slider>
        <lm-slider
          label="Volume"
          name="volume-invalid"
          value="120"
          invalid
          error-message="Value out of range."
        ></lm-slider>
      </div>
    </section>

    <section class="section" data-page="slider">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="slider-min" label="Min" value="0">
          <option value="0">0</option>
          <option value="10">10</option>
        </lm-select>
        <lm-select id="slider-max" label="Max" value="100">
          <option value="100">100</option>
          <option value="10">10</option>
          <option value="11">11</option>
        </lm-select>
        <lm-select id="slider-step" label="Step" value="1">
          <option value="1">1</option>
          <option value="5">5</option>
          <option value="any">Any</option>
        </lm-select>
        <lm-select id="slider-levels" label="Levels" value="0">
          <option value="0">Off</option>
          <option value="5">5 levels</option>
          <option value="10">10 levels</option>
        </lm-select>
        <lm-select id="slider-sticky" label="Sticky points" value="none">
          <option value="none">None</option>
          <option value="0:3, 50:8, 100:3">0 / 50 / 100</option>
          <option value="0:2, 45:6, 100:2">0 / 45 / 100</option>
        </lm-select>
        <lm-select id="slider-show-value" label="Show value" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="slider-state" label="State" value="normal">
          <option value="normal">Normal</option>
          <option value="disabled">Disabled</option>
          <option value="invalid">Invalid</option>
        </lm-select>
        <lm-select id="slider-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="slider-value" label="Value" value="50">
          <option value="0">0</option>
          <option value="50">50</option>
          <option value="100">100</option>
        </lm-select>
        <lm-select id="slider-help" label="Help text" value="none">
          <option value="none">None</option>
          <option value="Applies to the current output.">Help text</option>
        </lm-select>
        <lm-select id="slider-error" label="Error message" value="none">
          <option value="none">None</option>
          <option value="Value out of range.">Custom error</option>
        </lm-select>
      </div>
      <div class="fields" style="margin-block-start: var(--lm-space-3)">
        <lm-slider id="slider-demo" label="Volume" name="volume"></lm-slider>
      </div>
      <p id="slider-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const sliderDemo = document.querySelector<LmSlider>('#slider-demo');
  const sliderMin = document.querySelector<LmSelect>('#slider-min');
  const sliderMax = document.querySelector<LmSelect>('#slider-max');
  const sliderStep = document.querySelector<LmSelect>('#slider-step');
  const sliderLevels = document.querySelector<LmSelect>('#slider-levels');
  const sliderSticky = document.querySelector<LmSelect>('#slider-sticky');
  const sliderShowValue = document.querySelector<LmSelect>('#slider-show-value');
  const sliderState = document.querySelector<LmSelect>('#slider-state');
  const sliderSize = document.querySelector<LmSelect>('#slider-size');
  const sliderValue = document.querySelector<LmSelect>('#slider-value');
  const sliderHelp = document.querySelector<LmSelect>('#slider-help');
  const sliderError = document.querySelector<LmSelect>('#slider-error');
  const sliderStatus = document.querySelector<HTMLElement>('#slider-status');

  function updateSliderDemo(): void {
    if (!sliderDemo) return;
    const state = sliderState?.value ?? 'normal';
    const min = Number(sliderMin?.value || 0);
    const max = Number(sliderMax?.value || 100);
    sliderDemo.min = String(min);
    sliderDemo.max = String(max);
    sliderDemo.step = sliderStep?.value || '1';
    sliderDemo.levels = Number(sliderLevels?.value || 0);
    if (sliderSticky?.value && sliderSticky.value !== 'none') {
      sliderDemo.setAttribute('sticky-points', sliderSticky.value);
    } else {
      sliderDemo.removeAttribute('sticky-points');
    }
    sliderDemo.showValue = sliderShowValue?.value === 'yes';
    sliderDemo.disabled = state === 'disabled';
    sliderDemo.invalid = state === 'invalid';
    sliderDemo.size = (sliderSize?.value ?? 'md') as LmSlider['size'];
    sliderDemo.helpText = sliderHelp?.value === 'none' ? '' : sliderHelp?.value || '';
    sliderDemo.errorMessage = sliderError?.value === 'none' ? '' : sliderError?.value || '';
    if (sliderStatus) {
      sliderStatus.textContent = `${min}–${max} · step ${sliderDemo.step} · ${
        sliderDemo.levels ? `${sliderDemo.levels} levels` : 'no levels'
      } · ${sliderSticky?.value === 'none' ? 'no sticky points' : 'sticky points'} · ${
        sliderDemo.showValue ? 'value shown' : 'value hidden'
      } · ${state} · ${sliderDemo.size} · ${sliderDemo.helpText ? 'help' : 'no help'} · ${
        sliderDemo.errorMessage || 'no custom error'
      } · value ${sliderDemo.value}`;
    }
  }

  for (const select of [
    sliderMin,
    sliderMax,
    sliderStep,
    sliderLevels,
    sliderSticky,
    sliderShowValue,
    sliderState,
    sliderSize,
    sliderHelp,
    sliderError,
  ]) {
    select?.addEventListener('lm-change', updateSliderDemo);
  }
  updateSliderDemo();

  sliderValue?.addEventListener('lm-change', () => {
    if (sliderDemo) sliderDemo.value = sliderValue.value;
  });
  if (sliderDemo) sliderDemo.value = sliderValue?.value ?? '50';

  sliderDemo?.addEventListener('lm-change', (event) => {
    if (sliderStatus) {
      sliderStatus.textContent = `committed value: ${(event as CustomEvent<{ value: string }>).detail.value}`;
    }
  });
}
