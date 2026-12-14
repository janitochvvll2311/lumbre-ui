// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/dialog';
import '@lumbre-ui/components/input';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/switch';
import { wireOpen, wireClose } from './shared.js';
import type { LmDialog, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="dialog">
      <h2>Dialog</h2>
      <div class="row">
        <lm-button id="open-dialog">Open dialog</lm-button>
        <lm-button id="open-task" variant="outline">Task dialog</lm-button>
        <lm-button id="open-fullscreen" variant="ghost">Fullscreen dialog</lm-button>
      </div>
      <lm-dialog id="demo-dialog" label="Delete account">
        <p>This action cannot be undone. The account and its data will be removed.</p>
        <lm-button slot="footer" id="cancel-dialog" variant="ghost">Cancel</lm-button>
        <lm-button slot="footer" id="confirm-dialog" tone="danger">Delete</lm-button>
      </lm-dialog>
      <lm-dialog id="task-dialog" layout="task" label="Edit account">
        <div class="fields">
          <lm-input label="Name" name="dialog-name" value="Ada Lovelace"></lm-input>
          <lm-input label="Email" name="dialog-email" type="email" value="ada@example.com"></lm-input>
        </div>
        <lm-button slot="footer" id="cancel-task" variant="ghost">Cancel</lm-button>
        <lm-button slot="footer" id="save-task">Save</lm-button>
      </lm-dialog>
      <lm-dialog id="fullscreen-dialog" layout="fullscreen" label="Filters">
        <div class="fields">
          <lm-switch label="Only active"></lm-switch>
          <lm-switch label="Include archived"></lm-switch>
        </div>
        <lm-button slot="footer" id="close-fullscreen">Close</lm-button>
      </lm-dialog>
    </section>

    <section class="section" data-page="dialog">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="dialog-layout" label="Layout" value="dialog">
          <option value="dialog">Dialog</option>
          <option value="task">Task</option>
          <option value="fullscreen">Fullscreen</option>
        </lm-select>
        <lm-select id="dialog-label" label="Accessible name" value="Delete account">
          <option value="Delete account">Delete account</option>
          <option value="Confirm action">Confirm action</option>
        </lm-select>
        <lm-select id="dialog-dismissible" label="Dismissible" value="yes">
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </lm-select>
        <lm-select id="dialog-open" label="Open" value="no">
          <option value="no">Closed</option>
          <option value="yes">Open</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3)">
        <lm-dialog id="dialog-config-demo" label="Delete account">
          <p>This action cannot be undone.</p>
          <lm-button slot="footer" id="dialog-config-cancel" variant="ghost">Cancel</lm-button>
          <lm-button slot="footer" id="dialog-config-confirm" tone="danger">Delete</lm-button>
        </lm-dialog>
      </div>
      <p id="dialog-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const dialogDemo = document.querySelector<LmDialog>('#dialog-config-demo');
  const dialogLayout = document.querySelector<LmSelect>('#dialog-layout');
  const dialogLabel = document.querySelector<LmSelect>('#dialog-label');
  const dialogDismissible = document.querySelector<LmSelect>('#dialog-dismissible');
  const dialogOpen = document.querySelector<LmSelect>('#dialog-open');
  const dialogStatus = document.querySelector<HTMLElement>('#dialog-status');

  function updateDialogDemo(): void {
    if (!dialogDemo) return;
    dialogDemo.layout = (dialogLayout?.value ?? 'dialog') as LmDialog['layout'];
    dialogDemo.label = dialogLabel?.value || 'Delete account';
    dialogDemo.dismissible = dialogDismissible?.value === 'yes';
    const shouldOpen = dialogOpen?.value === 'yes';
    if (shouldOpen && !dialogDemo.open) dialogDemo.show();
    else if (!shouldOpen && dialogDemo.open) dialogDemo.hide();
    if (dialogStatus && !dialogDemo.open) {
      dialogStatus.textContent = `${dialogDemo.layout} · ${dialogDemo.label} · ${
        dialogDemo.dismissible ? 'dismissible' : 'fixed'
      } · closed`;
    }
  }

  for (const select of [dialogLayout, dialogLabel, dialogDismissible, dialogOpen]) {
    select?.addEventListener('lm-change', updateDialogDemo);
  }
  updateDialogDemo();

  dialogDemo?.addEventListener('lm-open', (event) => {
    if (dialogOpen) dialogOpen.value = 'yes';
    if (dialogStatus) dialogStatus.textContent = `open · ${(event as CustomEvent).detail.layout}`;
  });
  dialogDemo?.addEventListener('lm-close', (event) => {
    if (dialogOpen) dialogOpen.value = 'no';
    if (dialogStatus) dialogStatus.textContent = `close · ${(event as CustomEvent).detail.reason}`;
  });
  document
    .querySelector('#dialog-config-cancel')
    ?.addEventListener('click', () => dialogDemo?.hide());
  document
    .querySelector('#dialog-config-confirm')
    ?.addEventListener('click', () => dialogDemo?.hide());

  wireOpen('#open-dialog', '#demo-dialog');
  wireOpen('#open-task', '#task-dialog');
  wireOpen('#open-fullscreen', '#fullscreen-dialog');
  wireClose('#cancel-dialog', '#demo-dialog');
  wireClose('#confirm-dialog', '#demo-dialog');
  wireClose('#cancel-task', '#task-dialog');
  wireClose('#save-task', '#task-dialog');
  wireClose('#close-fullscreen', '#fullscreen-dialog');
}
