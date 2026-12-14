// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/icon';
import '@lumbre-ui/components/select';
import '@lumbre-ui/components/spinner';
import type { LmButton, LmIcon, LmSelect, LmSpinner } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="primitives">
      <h2>Primitives</h2>
      <div class="row">
        <lm-icon name="search" label="Search"></lm-icon>
        <lm-icon name="check" label="Saved"></lm-icon>
        <lm-icon name="chevron-down"></lm-icon>
        <lm-spinner size="sm" label="Loading"></lm-spinner>
        <lm-spinner label="Loading"></lm-spinner>
        <lm-button>
          <lm-icon slot="icon-start" name="plus"></lm-icon>
          Add account
        </lm-button>
      </div>
    </section>

    <section class="section" data-page="primitives">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="primitives-icon" label="Icon" value="search">
          <option value="search">search</option>
          <option value="check">check</option>
          <option value="plus">plus</option>
        </lm-select>
        <lm-select id="primitives-icon-size" label="Icon size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="primitives-icon-label" label="Icon label" value="Search">
          <option value="Search">Search</option>
          <option value="none">None (decorative)</option>
        </lm-select>
        <lm-select id="primitives-spinner-size" label="Spinner size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="primitives-spinner-label" label="Spinner label" value="Loading">
          <option value="Loading">Loading</option>
          <option value="Saving changes">Saving changes</option>
        </lm-select>
        <lm-select id="primitives-button-variant" label="Button variant" value="solid">
          <option value="solid">Solid</option>
          <option value="outline">Outline</option>
          <option value="ghost">Ghost</option>
        </lm-select>
      </div>
      <div class="row" style="margin-block-start: var(--lm-space-3)">
        <div id="primitives-demo" class="row"></div>
      </div>
      <p id="primitives-status" class="muted"></p>
    </section>
`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const primitivesDemo = document.querySelector<HTMLElement>('#primitives-demo');
  const primitivesIcon = document.querySelector<LmSelect>('#primitives-icon');
  const primitivesIconSize = document.querySelector<LmSelect>('#primitives-icon-size');
  const primitivesIconLabel = document.querySelector<LmSelect>('#primitives-icon-label');
  const primitivesSpinnerSize = document.querySelector<LmSelect>('#primitives-spinner-size');
  const primitivesSpinnerLabel = document.querySelector<LmSelect>('#primitives-spinner-label');
  const primitivesButtonVariant = document.querySelector<LmSelect>('#primitives-button-variant');
  const primitivesStatus = document.querySelector<HTMLElement>('#primitives-status');

  function updatePrimitivesDemo(): void {
    if (!primitivesDemo) return;
    primitivesDemo.replaceChildren();

    const icon = document.createElement('lm-icon') as LmIcon;
    icon.name = primitivesIcon?.value || 'search';
    icon.size = (primitivesIconSize?.value ?? 'md') as LmIcon['size'];
    icon.label = primitivesIconLabel?.value === 'none' ? '' : primitivesIconLabel?.value || '';

    const spinner = document.createElement('lm-spinner') as LmSpinner;
    spinner.size = (primitivesSpinnerSize?.value ?? 'md') as LmSpinner['size'];
    spinner.label = primitivesSpinnerLabel?.value || 'Loading';

    const button = document.createElement('lm-button') as LmButton;
    button.variant = (primitivesButtonVariant?.value ?? 'solid') as LmButton['variant'];
    const buttonIcon = document.createElement('lm-icon') as LmIcon;
    buttonIcon.slot = 'icon-start';
    buttonIcon.name = 'plus';
    button.append(buttonIcon, document.createTextNode('Add account'));

    primitivesDemo.append(icon, spinner, button);
    if (primitivesStatus) {
      primitivesStatus.textContent = `${icon.name} · ${icon.size} · ${
        icon.label ? `label: ${icon.label}` : 'decorative'
      } · spinner ${spinner.size} · ${spinner.label} · button ${button.variant}`;
    }
  }

  for (const select of [
    primitivesIcon,
    primitivesIconSize,
    primitivesIconLabel,
    primitivesSpinnerSize,
    primitivesSpinnerLabel,
    primitivesButtonVariant,
  ]) {
    select?.addEventListener('lm-change', updatePrimitivesDemo);
  }
  updatePrimitivesDemo();
}
