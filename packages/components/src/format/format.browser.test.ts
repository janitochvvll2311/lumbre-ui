import { afterEach, describe, expect, it } from 'vitest';
import { expectAxeClean } from '@test-utils/axe';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '../format-bytes/format-bytes.js';
import '../format-date/format-date.js';
import '../format-number/format-number.js';
import '../format-phone/format-phone.js';
import '../relative-time/relative-time.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('format primitives in the browser', () => {
  it('has no axe violations', async () => {
    const container = document.createElement('main');
    container.innerHTML = `
      <p><lm-format-number value="1234.5" locale="en-US"></lm-format-number></p>
      <p><lm-format-date date="2024-03-05T12:00:00Z" time-zone="UTC"></lm-format-date></p>
      <p><lm-format-bytes value="1536" display="long"></lm-format-bytes></p>
      <p><lm-format-phone value="+34 600 123 456"></lm-format-phone></p>
      <p><lm-relative-time date="2024-01-01T00:00:00Z"></lm-relative-time></p>
    `;
    document.body.append(container);
    const number = container.querySelector('lm-format-number');
    await number?.updateComplete;
    const phone = container.querySelector('lm-format-phone');
    await phone?.updateComplete;
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

    expect(number?.shadowRoot?.textContent).toContain('1,234.5');
    expect(phone?.shadowRoot?.textContent).toContain('600 12 34 56');
    await expectAxeClean();
  });
});
