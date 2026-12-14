// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/flag';
import '@lumbre-ui/components/select';
import type { LmFlag, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="flag">
      <h2>Flag</h2>
      <div class="demo-controls">
        <lm-select id="flag-country" label="Country" value="es">
          <option value="es">Spain</option>
          <option value="fr">France</option>
          <option value="de">Germany</option>
          <option value="it">Italy</option>
          <option value="pt">Portugal</option>
          <option value="gb">United Kingdom</option>
          <option value="us">United States</option>
          <option value="mx">Mexico</option>
          <option value="ar">Argentina</option>
          <option value="br">Brazil</option>
          <option value="jp">Japan</option>
          <option value="cn">China</option>
          <option value="in">India</option>
          <option value="au">Australia</option>
          <option value="ca">Canada</option>
          <option value="eu">European Union</option>
          <option value="zz">Unknown (zz)</option>
        </lm-select>
        <lm-select id="flag-label" label="Accessible name" value="auto">
          <option value="auto">Country name</option>
          <option value="none">None (decorative)</option>
          <option value="custom">Custom label</option>
        </lm-select>
        <lm-select id="flag-shape" label="Shape" value="rect">
          <option value="rect">Rect</option>
          <option value="circle">Circle</option>
        </lm-select>
        <lm-select id="flag-size" label="Size" value="md">
          <option value="sm">Small</option>
          <option value="md">Medium</option>
          <option value="lg">Large</option>
        </lm-select>
      </div>
      <div
        class="row"
        style="align-items: center; gap: var(--lm-space-3); margin-block-start: var(--lm-space-4)"
      >
        <lm-flag id="flag-demo" country="es" label="Spain"></lm-flag>
        <span id="flag-status" class="muted">es · rect · md</span>
      </div>
      <div
        class="row"
        style="align-items: center; gap: var(--lm-space-3); margin-block-start: var(--lm-space-3)"
      >
        <span class="muted"><lm-flag country="es" size="sm"></lm-flag> ES</span>
        <span class="muted"><lm-flag country="fr" size="sm"></lm-flag> FR</span>
        <span class="muted"><lm-flag country="de" size="sm"></lm-flag> DE</span>
        <span class="muted"><lm-flag country="jp" size="sm"></lm-flag> JP</span>
        <span class="muted"><lm-flag country="br" size="sm"></lm-flag> BR</span>
        <span class="muted"><lm-flag country="us" size="sm"></lm-flag> US</span>
      </div>
    </section>

`;

export function render(): string {
  return markup;
}

const FLAG_NAMES: Record<string, string> = {
  es: 'Spain',
  fr: 'France',
  de: 'Germany',
  it: 'Italy',
  pt: 'Portugal',
  gb: 'United Kingdom',
  us: 'United States',
  mx: 'Mexico',
  ar: 'Argentina',
  br: 'Brazil',
  jp: 'Japan',
  cn: 'China',
  in: 'India',
  au: 'Australia',
  ca: 'Canada',
  eu: 'European Union',
  zz: 'Unknown country',
};

export function setup(): void {
  const flagDemo = document.querySelector<LmFlag>('#flag-demo');
  const flagCountry = document.querySelector<LmSelect>('#flag-country');
  const flagLabel = document.querySelector<LmSelect>('#flag-label');
  const flagShape = document.querySelector<LmSelect>('#flag-shape');
  const flagSize = document.querySelector<LmSelect>('#flag-size');
  const flagStatus = document.querySelector<HTMLElement>('#flag-status');

  function updateFlagDemo(): void {
    if (!flagDemo) return;
    const country = flagCountry?.value || 'es';
    const labelMode = flagLabel?.value ?? 'auto';
    flagDemo.country = country;
    flagDemo.label =
      labelMode === 'none'
        ? ''
        : labelMode === 'custom'
          ? 'Country flag'
          : (FLAG_NAMES[country] ?? country);
    flagDemo.shape = (flagShape?.value ?? 'rect') as LmFlag['shape'];
    flagDemo.size = (flagSize?.value ?? 'md') as LmFlag['size'];
    if (flagStatus) {
      flagStatus.textContent = `${country} · ${flagDemo.shape} · ${flagDemo.size} · ${
        flagDemo.label ? `label: ${flagDemo.label}` : 'decorative'
      }`;
    }
  }

  for (const select of [flagCountry, flagLabel, flagShape, flagSize]) {
    select?.addEventListener('lm-change', updateFlagDemo);
  }
  updateFlagDemo();
}
