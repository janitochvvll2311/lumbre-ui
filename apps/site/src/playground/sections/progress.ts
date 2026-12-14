// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/progress';
import '@lumbre-ui/components/select';
import type { LmProgress, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="progress">
      <h2>Progress</h2>
      <lm-progress label="Upload" value="40" show-value></lm-progress>
      <lm-progress label="Saving" indeterminate></lm-progress>
      <lm-progress label="Storage" type="circular" value="72"></lm-progress>
    </section>

    <section class="section" data-page="progress">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="progress-type" label="Type" value="linear">
          <option value="linear">Linear</option>
          <option value="circular">Circular</option>
        </lm-select>
        <lm-select id="progress-tone" label="Tone" value="primary">
          <option value="primary">Primary</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="progress-value" label="Value" value="40">
          <option value="0">0</option>
          <option value="40">40</option>
          <option value="100">100</option>
        </lm-select>
        <lm-select id="progress-max" label="Max" value="100">
          <option value="100">100</option>
          <option value="200">200</option>
        </lm-select>
        <lm-select id="progress-indeterminate" label="Indeterminate" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="progress-show-value" label="Show value" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="progress-label" label="Accessible name" value="Upload">
          <option value="Upload">Upload</option>
          <option value="Saving changes">Saving changes</option>
          <option value="Storage">Storage</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 20rem">
        <lm-progress id="progress-demo" label="Upload" value="40"></lm-progress>
      </div>
      <p id="progress-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const progressDemo = document.querySelector<LmProgress>('#progress-demo');
  const progressType = document.querySelector<LmSelect>('#progress-type');
  const progressTone = document.querySelector<LmSelect>('#progress-tone');
  const progressValue = document.querySelector<LmSelect>('#progress-value');
  const progressMax = document.querySelector<LmSelect>('#progress-max');
  const progressIndeterminate = document.querySelector<LmSelect>('#progress-indeterminate');
  const progressShowValue = document.querySelector<LmSelect>('#progress-show-value');
  const progressLabel = document.querySelector<LmSelect>('#progress-label');
  const progressStatus = document.querySelector<HTMLElement>('#progress-status');

  function updateProgressDemo(): void {
    if (!progressDemo) return;
    progressDemo.type = (progressType?.value ?? 'linear') as LmProgress['type'];
    progressDemo.tone = (progressTone?.value ?? 'primary') as LmProgress['tone'];
    progressDemo.max = Number(progressMax?.value || 100);
    progressDemo.value = Number(progressValue?.value || 0);
    progressDemo.indeterminate = progressIndeterminate?.value === 'yes';
    progressDemo.showValue = progressShowValue?.value === 'yes';
    progressDemo.label = progressLabel?.value || 'Upload';
    if (progressStatus) {
      progressStatus.textContent = `${progressDemo.type} · ${progressDemo.tone} · ${
        progressDemo.indeterminate ? 'indeterminate' : `${progressDemo.value}/${progressDemo.max}`
      } · ${progressDemo.showValue ? 'value shown' : 'value hidden'} · ${progressDemo.label}`;
    }
  }

  for (const select of [
    progressType,
    progressTone,
    progressValue,
    progressMax,
    progressIndeterminate,
    progressShowValue,
    progressLabel,
  ]) {
    select?.addEventListener('lm-change', updateProgressDemo);
  }
  updateProgressDemo();
}
