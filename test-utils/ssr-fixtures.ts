import { html, type TemplateResult } from 'lit';
import { render } from '@lit-labs/ssr';
import { collectResultSync } from '@lit-labs/ssr/lib/render-result.js';
import { resetIdCounter } from '@lumbre-ui/core';

import '../packages/components/src/button/button.js';
import '../packages/components/src/input/input.js';
import '../packages/components/src/option/option.js';
import '../packages/components/src/select/select.js';

const fixtures: Record<string, TemplateResult> = {
  button: html`<lm-button variant="solid">Save</lm-button>`,
  input: html`<lm-input label="Name" name="name" value="Ada"></lm-input>`,
  select: html`<lm-select label="Plan" name="plan" value="pro"
    ><option value="free">Free</option>
    <option value="pro">Pro</option></lm-select
  >`,
};

/** Renders a named fixture to declarative-shadow-DOM HTML for hydration tests. */
export function renderSsrFixture(name: string): string {
  const fixture = fixtures[name];
  if (!fixture) throw new Error(`Unknown SSR fixture: ${name}`);
  resetIdCounter();
  return collectResultSync(render(fixture));
}
