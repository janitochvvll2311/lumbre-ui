import { afterEach, describe, expect, it, vi } from 'vitest';
import { LmConsole } from './console.js';

function createConsole(options: Partial<LmConsole> = {}): LmConsole {
  const element = document.createElement('lm-console') as LmConsole;
  Object.assign(element, options);
  document.body.append(element);
  return element;
}

function baseOf(element: LmConsole): HTMLElement {
  const base = element.shadowRoot?.querySelector<HTMLElement>('[part~="base"]');
  if (!base) throw new Error('Missing console base');
  return base;
}

function viewportOf(element: LmConsole): HTMLElement {
  const viewport = element.shadowRoot
    ?.querySelector('lm-scrollbar')
    ?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]');
  if (!viewport) throw new Error('Missing console viewport');
  return viewport;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('LmConsole', () => {
  it('renders an empty state inside a polite log region', async () => {
    const element = createConsole({ empty: 'Nothing here' });
    await element.updateComplete;

    const base = baseOf(element);
    expect(base.getAttribute('role')).toBe('log');
    expect(base.getAttribute('aria-live')).toBe('polite');
    expect(base.getAttribute('aria-label')).toBe('Console output');
    expect(base.textContent).toContain('Nothing here');
  });

  it('appends lines with their level', async () => {
    const element = createConsole();
    await element.updateComplete;

    element.write('Build finished', 'success');
    element.write('Missing file', 'error');
    await element.updateComplete;

    const lines = element.shadowRoot?.querySelectorAll('[part~="line"]');
    expect(lines).toHaveLength(2);
    expect(lines?.[0]?.getAttribute('data-level')).toBe('success');
    expect(lines?.[1]?.getAttribute('data-level')).toBe('error');
    expect(lines?.[1]?.textContent).toContain('Missing file');
  });

  it('renders the line text without template whitespace', async () => {
    const element = createConsole();
    element.write('first');
    element.write('second', 'warning');
    await element.updateComplete;

    const lines = element.shadowRoot?.querySelectorAll('[part~="line"]');
    expect(lines?.[0]?.textContent).toBe('first');
    expect(lines?.[1]?.textContent).toBe('Warning: second');
  });

  it('keeps severity text for assistive technology', async () => {
    const element = createConsole({ label: 'Output' });
    element.write('Quota low', 'warning');
    await element.updateComplete;

    expect(element.shadowRoot?.textContent).toContain('Warning:');
    expect(element.shadowRoot?.textContent).toContain('Quota low');
  });

  it('trims the oldest lines when maxLines is reached', async () => {
    const element = createConsole({ maxLines: 2 });
    element.write('one');
    element.write('two');
    element.write('three');
    await element.updateComplete;

    const text = element.shadowRoot?.querySelector('[part~="base"]')?.textContent ?? '';
    expect(text).not.toContain('one');
    expect(text).toContain('two');
    expect(text).toContain('three');
  });

  it('trims lines assigned directly', async () => {
    const element = createConsole({ maxLines: 2 });
    element.lines = [{ text: 'a' }, { text: 'b' }, { text: 'c' }];
    await element.updateComplete;

    expect(element.lines).toHaveLength(2);
    expect(element.lines.map((line) => line.text)).toEqual(['b', 'c']);
  });

  it('renders text as text, never as HTML', async () => {
    const element = createConsole();
    element.write('<img src=x onerror="alert(1)">');
    await element.updateComplete;

    expect(element.shadowRoot?.querySelector('img')).toBeNull();
    expect(element.shadowRoot?.textContent).toContain('<img src=x onerror="alert(1)">');
  });

  it('clears the output and emits lm-clear', async () => {
    const element = createConsole();
    element.write('one');
    await element.updateComplete;
    const listener = vi.fn();
    element.addEventListener('lm-clear', listener);

    element.clear();
    await element.updateComplete;

    expect(element.lines).toEqual([]);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(element.shadowRoot?.textContent).toContain('No output yet');
  });

  it('scrolls to the newest line when autoScroll is enabled', async () => {
    const element = createConsole();
    await element.updateComplete;
    const viewport = viewportOf(element);
    Object.defineProperty(viewport, 'scrollHeight', { configurable: true, value: 480 });

    element.write('newest');
    await element.updateComplete;

    expect(viewport.scrollTop).toBe(480);
  });

  it('does not scroll when autoScroll is disabled', async () => {
    const element = createConsole({ autoScroll: false });
    await element.updateComplete;
    const viewport = viewportOf(element);
    Object.defineProperty(viewport, 'scrollHeight', { configurable: true, value: 480 });

    element.write('newest');
    await element.updateComplete;

    expect(viewport.scrollTop).toBe(0);
  });

  it('falls back to info for unknown levels', async () => {
    const element = createConsole();
    element.write('fallback', 'debug' as never);
    await element.updateComplete;

    expect(element.lines[0]?.level).toBe('info');
  });
});
