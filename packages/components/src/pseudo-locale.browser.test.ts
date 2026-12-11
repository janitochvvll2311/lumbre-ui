import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import { msg } from '@lumbre-ui/core/i18n';
import { configurePseudoLocale, resetPseudoLocale } from '@test-utils/pseudo-locale';
import './spinner/spinner.js';
import './select/select.js';
import './option/option.js';
import './date-picker/date-picker.js';
import './time-picker/time-picker.js';
import './timezone-picker/timezone-picker.js';
import './color-picker/color-picker.js';
import './dropzone/dropzone.js';
import './file-picker/file-picker.js';

let container: HTMLDivElement;

beforeAll(async () => {
  await configurePseudoLocale();
});

afterAll(async () => {
  await resetPseudoLocale();
});

afterEach(() => {
  container?.remove();
});

function textContentDeep(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof Element)) return '';

  let text = '';
  for (const child of node.shadowRoot?.childNodes ?? []) text += textContentDeep(child);
  for (const child of node.childNodes) text += textContentDeep(child);
  return text;
}

async function settle(elements: Element[]): Promise<void> {
  await Promise.all(
    elements.map(
      (element) => (element as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete,
    ),
  );
  await new Promise((resolve) => requestAnimationFrame(resolve));
}

describe('pseudo-locale expansion', () => {
  it('activates the pseudo catalog', () => {
    expect(msg('Loading', { id: 'spinner.loading' })).toContain('⟦');
    expect(msg('Loading', { id: 'spinner.loading' })).not.toBe('Loading');
  });

  it('renders expanded internal strings without horizontal overflow', async () => {
    document.body.style.margin = '0';
    container = document.createElement('div');
    container.style.width = '320px';
    container.innerHTML = `
      <lm-spinner></lm-spinner>
      <lm-select label="Plan"><option value="a">A</option></lm-select>
      <lm-date-picker label="Date"></lm-date-picker>
      <lm-time-picker label="Time"></lm-time-picker>
      <lm-timezone-picker label="Zone"></lm-timezone-picker>
      <lm-color-picker label="Color"></lm-color-picker>
      <lm-dropzone label="Uploads"></lm-dropzone>
      <lm-file-picker label="Files"></lm-file-picker>
    `;
    document.body.append(container);

    await settle(
      [...container.querySelectorAll('*')].filter((element) => element.localName.startsWith('lm-')),
    );

    expect(textContentDeep(container)).toContain('⟦');
    expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth + 1);
  });
});
