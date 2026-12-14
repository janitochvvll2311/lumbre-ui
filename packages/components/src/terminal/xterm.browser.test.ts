import { afterEach, describe, expect, it } from 'vitest';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './terminal.js';
import { xtermAdapter } from './xterm.js';
import type { LmTerminal } from './terminal.js';
import type { TerminalTransport } from './terminal-types.js';

type Stream = TerminalTransport & {
  emit(data: string): void;
  written: string[];
  sizes: Array<[number, number]>;
};

function transport(): Stream {
  const listeners = new Set<(data: string) => void>();
  const written: string[] = [];
  const sizes: Array<[number, number]> = [];
  return {
    written,
    sizes,
    write(data) {
      written.push(data);
    },
    onData(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    resize(cols, rows) {
      sizes.push([cols, rows]);
    },
    emit(data) {
      for (const listener of listeners) listener(data);
    },
  };
}

async function mount(
  adapter = xtermAdapter(),
  stream = transport(),
): Promise<{ terminal: LmTerminal; transport: Stream }> {
  const main = document.createElement('main');
  document.body.append(main);
  const terminal = document.createElement('lm-terminal') as LmTerminal;
  terminal.transport = stream;
  terminal.adapter = adapter;
  main.append(terminal);
  await terminal.updateComplete;
  await expect.poll(() => terminal.shadowRoot?.querySelector('.xterm') !== null).toBe(true);
  // Let xterm finish its first open frame before writing.
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
  return { terminal, transport: stream };
}

function backgroundColor(terminal: LmTerminal): string {
  const surface = terminal.shadowRoot?.querySelector<HTMLElement>('.xterm-scrollable-element');
  return surface ? getComputedStyle(surface).backgroundColor : '';
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-lm-theme');
});

describe('xterm adapter', () => {
  it('mounts xterm, reports its size and renders ANSI output', async () => {
    const { terminal, transport: stream } = await mount();

    await expect.poll(() => stream.sizes.length).toBeGreaterThan(0);
    const [cols, rows] = stream.sizes.at(-1) ?? [0, 0];
    expect(cols).toBeGreaterThan(1);
    expect(rows).toBeGreaterThan(1);

    stream.emit('\u001b[32mready\u001b[0m\r\n');
    await expect
      .poll(() => terminal.shadowRoot?.querySelector('.xterm-rows')?.textContent ?? '')
      .toContain('ready');
    expect(terminal.shadowRoot?.querySelector('.xterm-fg-2')).not.toBeNull();
  });

  it('forwards input, exposes the accessibility tree and disposes the view', async () => {
    const { terminal, transport: stream } = await mount();

    terminal.write('ls\r');
    expect(stream.written).toEqual(['ls\r']);
    expect(terminal.shadowRoot?.querySelector('.xterm-accessibility')).not.toBeNull();

    terminal.remove();
    expect(terminal.shadowRoot?.querySelector('.xterm')).toBeNull();
    expect(terminal.shadowRoot?.querySelector('style[data-lm-xterm]')).toBeNull();
  });

  it('themes the viewport from tokens and honors theme overrides', async () => {
    const { terminal } = await mount();
    expect(backgroundColor(terminal)).toBe('rgb(236, 239, 244)');

    document.documentElement.dataset.lmTheme = 'dark';
    const dark = await mount();
    expect(backgroundColor(dark.terminal)).toBe('rgb(20, 24, 33)');

    const overridden = await mount(xtermAdapter({ theme: { background: 'rgb(1, 2, 3)' } }));
    expect(backgroundColor(overridden.terminal)).toBe('rgb(1, 2, 3)');
  });
});
