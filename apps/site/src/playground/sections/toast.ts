// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/toast';
import type { LmSelect, LmToast } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="toast">
      <h2>Toast</h2>
      <div class="row">
        <lm-button id="toast-success">Show success</lm-button>
        <lm-button id="toast-danger" variant="outline">Persistent danger</lm-button>
        <lm-button id="toast-action" variant="ghost">With action</lm-button>
        <lm-button id="toast-rich" variant="outline">Rich content</lm-button>
      </div>
      <lm-toast id="toasts" position="bottom-end"></lm-toast>
    </section>

    <section class="section" data-page="toast">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="toast-position" label="Position" value="bottom-end">
          <option value="top-start">top-start</option>
          <option value="top-center">top-center</option>
          <option value="top-end">top-end</option>
          <option value="bottom-start">bottom-start</option>
          <option value="bottom-center">bottom-center</option>
          <option value="bottom-end">bottom-end</option>
        </lm-select>
        <lm-select id="toast-max" label="Max visible" value="4">
          <option value="1">1</option>
          <option value="4">4</option>
          <option value="8">8</option>
        </lm-select>
        <lm-select id="toast-duration" label="Default duration" value="5000">
          <option value="1000">1 s</option>
          <option value="5000">5 s</option>
          <option value="0">Persistent</option>
        </lm-select>
        <lm-select id="toast-tone" label="Tone" value="success">
          <option value="neutral">Neutral</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="toast-dismissible" label="Dismissible" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="toast-config-action" label="Action" value="no">
          <option value="no">None</option>
          <option value="yes">Undo button</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <button id="toast-config-show" type="button">Show toast</button>
        <button id="toast-config-clear" type="button">Dismiss all</button>
      </div>
      <p id="toast-config-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const toastDemo = document.querySelector<LmToast>('#toasts');
  const toastPosition = document.querySelector<LmSelect>('#toast-position');
  const toastMax = document.querySelector<LmSelect>('#toast-max');
  const toastDuration = document.querySelector<LmSelect>('#toast-duration');
  const toastTone = document.querySelector<LmSelect>('#toast-tone');
  const toastDismissible = document.querySelector<LmSelect>('#toast-dismissible');
  const toastAction = document.querySelector<LmSelect>('#toast-config-action');
  const toastConfigStatus = document.querySelector<HTMLElement>('#toast-config-status');

  function updateToastDemo(): void {
    if (!toastDemo) return;
    toastDemo.position = (toastPosition?.value ?? 'bottom-end') as LmToast['position'];
    toastDemo.max = Number(toastMax?.value || 4);
    toastDemo.duration = Number(toastDuration?.value || 5000);
    if (toastConfigStatus) {
      toastConfigStatus.textContent = `${toastDemo.position} · max ${toastDemo.max} · ${
        toastDemo.duration ? `${toastDemo.duration} ms` : 'persistent'
      } · ${toastDemo.toasts.length} visible`;
    }
  }

  for (const select of [
    toastPosition,
    toastMax,
    toastDuration,
    toastTone,
    toastDismissible,
    toastAction,
  ]) {
    select?.addEventListener('lm-change', updateToastDemo);
  }
  updateToastDemo();

  toastDemo?.addEventListener('lm-close', () => updateToastDemo());
  document.querySelector('#toast-config-show')?.addEventListener('click', () => {
    if (!toastDemo) return;
    const duration = Number(toastDuration?.value || 5000);
    toastDemo.show({
      message: 'Changes saved.',
      tone: (toastTone?.value ?? 'success') as 'neutral' | 'success' | 'warning' | 'danger',
      duration,
      dismissible: toastDismissible?.value === 'yes',
      ...(toastAction?.value === 'yes'
        ? {
            action: {
              label: 'Undo',
              onSelect: () => {
                if (toastConfigStatus) toastConfigStatus.textContent = 'Undo selected';
              },
            },
          }
        : {}),
    });
    if (toastConfigStatus) {
      toastConfigStatus.textContent = `shown · ${toastTone?.value} · ${toastDemo.toasts.length} visible`;
    }
  });
  document.querySelector('#toast-config-clear')?.addEventListener('click', () => {
    toastDemo?.dismissAll();
    if (toastConfigStatus) toastConfigStatus.textContent = 'all toasts dismissed';
  });

  const toasts = document.querySelector<LmToast>('#toasts');

  document.querySelector('#toast-success')?.addEventListener('click', () => {
    toasts?.show({ message: 'Changes saved.', tone: 'success' });
  });
  document.querySelector('#toast-danger')?.addEventListener('click', () => {
    toasts?.show({ message: 'Connection lost.', tone: 'danger', duration: 0 });
  });
  document.querySelector('#toast-action')?.addEventListener('click', () => {
    toasts?.show({
      message: 'Conversation archived.',
      action: { label: 'Undo', onSelect: () => toasts.show({ message: 'Restored.' }) },
    });
  });
  document.querySelector('#toast-rich')?.addEventListener('click', () => {
    const strong = document.createElement('strong');
    strong.textContent = 'Deploy finished';
    const link = document.createElement('a');
    link.href = '#toast-rich';
    link.textContent = 'View logs';
    toasts?.show({ tone: 'success', content: [strong, ' · ', link], duration: 0 });
  });
}
