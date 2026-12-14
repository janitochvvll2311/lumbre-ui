// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/icon';
import '@lumbre-ui/components/list';
import '@lumbre-ui/components/option';
import '@lumbre-ui/components/select';
import type { LmIcon, LmList, LmOption, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="list">
      <h2>List</h2>
      <lm-list selection-mode="single" value="inbox" label="Folders">
        <lm-option value="inbox">
          <lm-icon slot="media" name="search"></lm-icon>
          <span slot="label">Inbox</span>
          <span slot="description">12 unread</span>
        </lm-option>
        <lm-option value="sent">
          <lm-icon slot="media" name="info"></lm-icon>
          <span slot="label">Sent</span>
        </lm-option>
        <lm-option value="archive" disabled>
          <lm-icon slot="media" name="close"></lm-icon>
          <span slot="label">Archive</span>
        </lm-option>
      </lm-list>
    </section>

    <section class="section" data-page="list">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="list-mode" label="Selection" value="single">
          <option value="none">None</option>
          <option value="single">Single</option>
          <option value="multiple">Multiple</option>
        </lm-select>
        <lm-select id="list-value" label="Value" value="inbox">
          <option value="">None</option>
          <option value="inbox">Inbox</option>
          <option value="sent">Sent</option>
          <option value="archive">Archive</option>
        </lm-select>
        <lm-select id="list-label" label="Accessible name" value="Folders">
          <option value="Folders">Folders</option>
          <option value="Recent files">Recent files</option>
        </lm-select>
        <lm-select id="list-disabled" label="Disabled item" value="archive">
          <option value="">None</option>
          <option value="archive">Archive</option>
        </lm-select>
        <lm-select id="list-content" label="Content" value="plain">
          <option value="plain">Plain labels</option>
          <option value="rich">Rich media + description</option>
        </lm-select>
      </div>
      <div style="margin-block-start: var(--lm-space-3); max-inline-size: 22rem">
        <lm-list id="list-demo" selection-mode="single" value="inbox" label="Folders">
          <lm-option value="inbox">Inbox</lm-option>
          <lm-option value="sent">Sent</lm-option>
          <lm-option value="archive">Archive</lm-option>
        </lm-list>
      </div>
      <p id="list-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const listDemo = document.querySelector<LmList>('#list-demo');
  const listMode = document.querySelector<LmSelect>('#list-mode');
  const listValue = document.querySelector<LmSelect>('#list-value');
  const listLabel = document.querySelector<LmSelect>('#list-label');
  const listDisabled = document.querySelector<LmSelect>('#list-disabled');
  const listContent = document.querySelector<LmSelect>('#list-content');
  const listStatus = document.querySelector<HTMLElement>('#list-status');

  function renderListOptions(): void {
    if (!listDemo) return;
    const rich = listContent?.value === 'rich';
    const options = [
      { value: 'inbox', label: 'Inbox', description: 'Unread messages', icon: 'file-text' },
      { value: 'sent', label: 'Sent', description: 'Outgoing messages', icon: 'check' },
      { value: 'archive', label: 'Archive', description: 'Stored items', icon: 'archive' },
    ];
    listDemo.replaceChildren();
    for (const item of options) {
      const option = document.createElement('lm-option') as LmOption;
      option.value = item.value;
      option.label = item.label;
      if (rich) {
        const icon = document.createElement('lm-icon') as LmIcon;
        icon.slot = 'media';
        icon.name = item.icon;
        const label = document.createElement('span');
        label.slot = 'label';
        label.textContent = item.label;
        const description = document.createElement('span');
        description.slot = 'description';
        description.textContent = item.description;
        option.append(icon, label, description);
      } else {
        option.textContent = item.label;
      }
      option.disabled = option.value === listDisabled?.value;
      listDemo.append(option);
    }
  }

  function updateListDemo(): void {
    if (!listDemo) return;
    listDemo.selectionMode = (listMode?.value ?? 'none') as LmList['selectionMode'];
    renderListOptions();
    listDemo.value = listValue?.value || '';
    listDemo.label = listLabel?.value || 'Folders';
    if (listStatus) {
      listStatus.textContent = `${listDemo.selectionMode} · value ${listDemo.value || 'none'} · ${
        listDemo.label
      } · ${listContent?.value === 'rich' ? 'rich options' : 'plain options'} · ${
        listDisabled?.value ? `${listDisabled.value} disabled` : 'no disabled item'
      }`;
    }
  }

  for (const select of [listMode, listValue, listLabel, listDisabled, listContent]) {
    select?.addEventListener('lm-change', updateListDemo);
  }
  updateListDemo();

  listDemo?.addEventListener('lm-change', (event) => {
    if (listStatus) {
      const detail = (event as CustomEvent<{ values: string[] }>).detail;
      listStatus.textContent = `selected: ${detail.values.join(', ') || 'none'}`;
    }
  });
}
