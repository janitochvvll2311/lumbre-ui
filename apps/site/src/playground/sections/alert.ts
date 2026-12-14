// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/alert';
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/select';
import type { LmAlert, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="alert">
      <h2>Alert</h2>
      <lm-alert tone="success" heading="Changes saved">
        Your profile is up to date.
      </lm-alert>
      <lm-alert tone="warning" heading="Quota almost reached" dismissible>
        You have used 90% of your storage.
        <lm-button slot="actions" size="sm" variant="outline">Upgrade</lm-button>
      </lm-alert>
    </section>

    <section class="section" data-page="alert">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="alert-tone" label="Tone" value="success">
          <option value="neutral">Neutral</option>
          <option value="primary">Primary</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="alert-heading" label="Heading" value="Saved">
          <option value="Saved">Saved</option>
          <option value="Quota almost reached">Quota</option>
          <option value="none">None</option>
        </lm-select>
        <lm-select id="alert-dismissible" label="Dismissible" value="no">
          <option value="no">No</option>
          <option value="yes">Yes</option>
        </lm-select>
        <lm-select id="alert-open" label="Open" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="alert-actions" label="Actions slot" value="none">
          <option value="none">None</option>
          <option value="button">Button</option>
        </lm-select>
        <lm-select id="alert-icon" label="Icon slot" value="none">
          <option value="none">None</option>
          <option value="check">check</option>
          <option value="info">info</option>
          <option value="triangle-alert">triangle-alert</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-alert id="alert-demo" tone="success" heading="Saved">Your changes are live.</lm-alert>
      </div>
      <p id="alert-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const alertDemo = document.querySelector<LmAlert>('#alert-demo');
  const alertTone = document.querySelector<LmSelect>('#alert-tone');
  const alertHeading = document.querySelector<LmSelect>('#alert-heading');
  const alertDismissible = document.querySelector<LmSelect>('#alert-dismissible');
  const alertOpen = document.querySelector<LmSelect>('#alert-open');
  const alertActions = document.querySelector<LmSelect>('#alert-actions');
  const alertIcon = document.querySelector<LmSelect>('#alert-icon');
  const alertStatus = document.querySelector<HTMLElement>('#alert-status');

  function updateAlertDemo(): void {
    if (!alertDemo) return;
    alertDemo.tone = (alertTone?.value ?? 'neutral') as LmAlert['tone'];
    alertDemo.heading = alertHeading?.value === 'none' ? '' : alertHeading?.value || '';
    alertDemo.dismissible = alertDismissible?.value === 'yes';
    alertDemo.open = alertOpen?.value === 'yes';
    alertDemo.querySelector(':scope > [slot="actions"]')?.remove();
    alertDemo.querySelector(':scope > [slot="icon"]')?.remove();
    if (alertActions?.value === 'button') {
      const button = document.createElement('lm-button');
      button.slot = 'actions';
      button.size = 'sm';
      button.variant = 'outline';
      button.textContent = 'Upgrade';
      alertDemo.append(button);
    }
    if (alertIcon?.value && alertIcon.value !== 'none') {
      const icon = document.createElement('lm-icon');
      icon.slot = 'icon';
      icon.name = alertIcon.value;
      alertDemo.append(icon);
    }
    if (alertStatus) {
      alertStatus.textContent = `${alertDemo.tone} · ${alertDemo.heading || 'no heading'} · ${
        alertDemo.dismissible ? 'dismissible' : 'fixed'
      } · ${alertDemo.open ? 'open' : 'closed'} · ${
        alertActions?.value === 'button' ? 'actions' : 'no actions'
      } · ${alertIcon?.value && alertIcon.value !== 'none' ? `${alertIcon.value} icon` : 'no icon'}`;
    }
  }

  for (const select of [
    alertTone,
    alertHeading,
    alertDismissible,
    alertOpen,
    alertActions,
    alertIcon,
  ]) {
    select?.addEventListener('lm-change', updateAlertDemo);
  }
  updateAlertDemo();

  alertDemo?.addEventListener('lm-close', () => {
    if (alertOpen) alertOpen.value = 'no';
    updateAlertDemo();
  });
}
