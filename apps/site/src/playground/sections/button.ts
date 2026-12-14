// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/select';
import type { LmButton, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="button">
      <h2>Configuration</h2>
      <div class="demo-controls">
        <lm-select id="button-variant" label="Variant" value="solid">
          <option value="solid">Solid</option>
          <option value="outline">Outline</option>
          <option value="ghost">Ghost</option>
          <option value="plain">Plain</option>
        </lm-select>
        <lm-select id="button-tone" label="Tone" value="primary">
          <option value="neutral">Neutral</option>
          <option value="primary">Primary</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="danger">Danger</option>
        </lm-select>
        <lm-select id="button-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
        <lm-select id="button-state" label="State" value="normal">
          <option value="normal">Enabled</option>
          <option value="disabled">Disabled</option>
          <option value="loading">Loading</option>
        </lm-select>
        <lm-select id="button-type" label="Type" value="button">
          <option value="button">Button</option>
          <option value="submit">Submit</option>
          <option value="reset">Reset</option>
        </lm-select>
        <lm-select id="button-icon" label="Icon slot" value="none">
          <option value="none">None</option>
          <option value="start">icon-start</option>
          <option value="end">icon-end</option>
          <option value="both">Both slots</option>
        </lm-select>
        <lm-select id="button-label" label="Label" value="Save">
          <option value="Save">Save</option>
          <option value="Delete">Delete</option>
          <option value="Cancel">Cancel</option>
        </lm-select>
        <lm-select id="button-content" label="Content" value="text">
          <option value="text">Text label</option>
          <option value="icon-only">Icon only (aria-label)</option>
        </lm-select>
      </div>
      <form id="button-form" class="row" style="margin-block-start: var(--lm-space-3)">
        <lm-button id="button-demo" name="intent" value="save">Save</lm-button>
        <input id="button-query" name="query" value="lumbre" aria-label="Query" />
      </form>
      <p id="button-status" class="muted">Click the button; switch type to submit or reset to test form behavior.</p>
    </section>

    <section class="section" data-page="button">
      <h2>Variants</h2>
      <div class="row">
        <lm-button>Solid</lm-button>
        <lm-button variant="outline">Outline</lm-button>
        <lm-button variant="ghost">Ghost</lm-button>
        <lm-button variant="plain">Plain</lm-button>
      </div>
    </section>

    <section class="section" data-page="button">
      <h2>Tones</h2>
      <div class="row">
        <lm-button tone="neutral">Neutral</lm-button>
        <lm-button tone="primary">Primary</lm-button>
        <lm-button tone="success">Success</lm-button>
        <lm-button tone="warning">Warning</lm-button>
        <lm-button tone="danger">Danger</lm-button>
      </div>
    </section>

    <section class="section" data-page="button">
      <h2>Sizes</h2>
      <div class="row">
        <lm-button size="sm">Small</lm-button>
        <lm-button size="md">Medium</lm-button>
        <lm-button size="lg">Large</lm-button>
      </div>
    </section>

    <section class="section" data-page="button">
      <h2>States</h2>
      <div class="row">
        <lm-button disabled>Disabled</lm-button>
        <lm-button loading>Loading</lm-button>
        <lm-button aria-label="Close" variant="outline">×</lm-button>
      </div>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const buttonDemo = document.querySelector<LmButton>('#button-demo');
  const buttonForm = document.querySelector<HTMLFormElement>('#button-form');
  const buttonVariant = document.querySelector<LmSelect>('#button-variant');
  const buttonTone = document.querySelector<LmSelect>('#button-tone');
  const buttonSize = document.querySelector<LmSelect>('#button-size');
  const buttonState = document.querySelector<LmSelect>('#button-state');
  const buttonType = document.querySelector<LmSelect>('#button-type');
  const buttonIcon = document.querySelector<LmSelect>('#button-icon');
  const buttonLabel = document.querySelector<LmSelect>('#button-label');
  const buttonContent = document.querySelector<LmSelect>('#button-content');
  const buttonStatus = document.querySelector<HTMLElement>('#button-status');

  function updateButtonDemo(): void {
    if (!buttonDemo) return;
    const label = buttonLabel?.value || 'Save';
    const content = buttonContent?.value ?? 'text';
    const icon =
      content === 'icon-only' && buttonIcon?.value === 'none' ? 'start' : buttonIcon?.value;
    buttonDemo.variant = (buttonVariant?.value ?? 'solid') as LmButton['variant'];
    buttonDemo.tone = (buttonTone?.value ?? 'primary') as LmButton['tone'];
    buttonDemo.size = (buttonSize?.value ?? 'md') as LmButton['size'];
    buttonDemo.disabled = buttonState?.value === 'disabled';
    buttonDemo.loading = buttonState?.value === 'loading';
    buttonDemo.type = (buttonType?.value ?? 'button') as LmButton['type'];
    buttonDemo.value = label.toLowerCase();
    buttonDemo.ariaLabel = content === 'icon-only' ? label : '';
    buttonDemo.replaceChildren();
    const appendIcon = (slot: 'icon-start' | 'icon-end', name: string): void => {
      const element = document.createElement('lm-icon');
      element.slot = slot;
      element.name = name;
      buttonDemo?.append(element);
    };
    if (icon === 'start' || icon === 'both') appendIcon('icon-start', 'plus');
    if (content === 'text') buttonDemo.append(document.createTextNode(label));
    if (icon === 'end' || icon === 'both') appendIcon('icon-end', 'chevron-right');
    if (buttonStatus && buttonState?.value === 'normal') {
      buttonStatus.textContent = `${buttonDemo.variant} · ${buttonDemo.tone} · ${buttonDemo.size} · ${
        buttonDemo.type
      } · ${icon ?? 'no icon'} · ${content === 'icon-only' ? `aria-label: ${label}` : label}`;
    } else if (buttonStatus) {
      buttonStatus.textContent = `${buttonState?.value} · ${label}`;
    }
  }

  for (const select of [
    buttonVariant,
    buttonTone,
    buttonSize,
    buttonState,
    buttonType,
    buttonIcon,
    buttonLabel,
    buttonContent,
  ]) {
    select?.addEventListener('lm-change', updateButtonDemo);
  }
  updateButtonDemo();

  buttonDemo?.addEventListener('click', () => {
    if (buttonDemo.type !== 'button' || !buttonStatus) return;
    buttonStatus.textContent = `click · intent=${buttonDemo.value}`;
  });
  buttonForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!buttonStatus) return;
    const submitter = (event as SubmitEvent).submitter as HTMLButtonElement | null;
    const data = new FormData(buttonForm, submitter ?? undefined);
    buttonStatus.textContent = `submit · intent=${data.get('intent')} · query=${data.get('query')}`;
  });
  buttonForm?.addEventListener('reset', () => {
    if (buttonStatus) buttonStatus.textContent = 'reset · form restored';
  });
}
