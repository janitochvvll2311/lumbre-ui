import { afterEach, describe, expect, it, vi } from 'vitest';
import { LmTerminal } from './terminal.js';
import type { TerminalAdapter } from './terminal-types.js';
import { createTerminalSimulator } from './simulator.js';

function createTerminal(options: Partial<LmTerminal> = {}): LmTerminal {
  const element = document.createElement('lm-terminal') as LmTerminal;
  Object.assign(element, options);
  document.body.append(element);
  return element;
}

function surfaceOf(element: LmTerminal): HTMLElement {
  const surface = element.shadowRoot?.querySelector<HTMLElement>('[part~="surface"]');
  if (!surface) throw new Error('Missing surface');
  return surface;
}

function textOf(element: LmTerminal): string {
  return surfaceOf(element).textContent ?? '';
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('LmTerminal', () => {
  it('renders transport output through the text adapter', async () => {
    const simulator = createTerminalSimulator({ ansi: false, banner: ['Ready'] });
    const terminal = createTerminal({ transport: simulator });
    await terminal.updateComplete;

    await vi.waitFor(() => expect(textOf(terminal)).toContain('Ready'));
    expect(textOf(terminal)).toContain('$ ');
    simulator.dispose();
  });

  it('forwards input to the transport and echoes it', async () => {
    const simulator = createTerminalSimulator({ ansi: false });
    const terminal = createTerminal({ transport: simulator });
    await terminal.updateComplete;

    terminal.write('echo hi\r');
    await vi.waitFor(() => expect(textOf(terminal)).toContain('hi'));
    expect(simulator.commands).toEqual(['echo hi']);

    simulator.dispose();
  });

  it('buffers output while a new adapter mounts', async () => {
    const first = createTerminalSimulator({ ansi: false, banner: ['one'] });
    const terminal = createTerminal({ transport: first });
    await terminal.updateComplete;
    await vi.waitFor(() => expect(textOf(terminal)).toContain('one'));

    let resolveSession: (() => void) | undefined;
    const writes: string[] = [];
    const deferred: TerminalAdapter = {
      id: 'deferred',
      mount: () =>
        new Promise((resolve) => {
          resolveSession = () =>
            resolve({
              write: (data) => writes.push(data),
              dispose: () => {},
            });
        }),
    };

    const second = createTerminalSimulator({ ansi: false, banner: ['two'] });
    terminal.transport = second;
    terminal.adapter = deferred;
    await terminal.updateComplete;

    resolveSession?.();
    await vi.waitFor(() => expect(writes.join('')).toContain('two'));
    expect(textOf(terminal)).not.toContain('two');

    first.dispose();
    second.dispose();
  });

  it('clears the adapter viewport', async () => {
    const simulator = createTerminalSimulator({ ansi: false, banner: ['Ready'] });
    const terminal = createTerminal({ transport: simulator });
    await terminal.updateComplete;
    await vi.waitFor(() => expect(textOf(terminal)).toContain('Ready'));

    terminal.clear();
    expect(textOf(terminal)).toBe('');
    simulator.dispose();
  });

  it('focuses the adapter surface', async () => {
    const simulator = createTerminalSimulator({ ansi: false });
    const terminal = createTerminal({ transport: simulator });
    await terminal.updateComplete;

    terminal.focus();

    const viewport = terminal.shadowRoot
      ?.querySelector('lm-scrollbar')
      ?.shadowRoot?.querySelector<HTMLElement>('[part~="viewport"]');
    expect(viewport?.getAttribute('tabindex')).toBe('0');
    expect(terminal.shadowRoot?.querySelector('lm-scrollbar')?.shadowRoot?.activeElement).toBe(
      viewport,
    );
    simulator.dispose();
  });

  it('mounts a custom adapter and remounts when it changes', async () => {
    const simulator = createTerminalSimulator({ ansi: false });
    const first = vi.fn(() => ({ write: vi.fn(), dispose: vi.fn() }));
    const second = vi.fn(() => ({ write: vi.fn(), dispose: vi.fn() }));
    const terminal = createTerminal({
      transport: simulator,
      adapter: { id: 'first', mount: first } satisfies TerminalAdapter,
    });
    await terminal.updateComplete;
    await vi.waitFor(() => expect(first).toHaveBeenCalledTimes(1));
    const firstSession = first.mock.results[0]?.value as { dispose: ReturnType<typeof vi.fn> };

    terminal.adapter = { id: 'second', mount: second } satisfies TerminalAdapter;
    await terminal.updateComplete;

    await vi.waitFor(() => expect(second).toHaveBeenCalledTimes(1));
    expect(firstSession.dispose).toHaveBeenCalled();
    terminal.remove();
    simulator.dispose();
  });

  it('reports adapter failures', async () => {
    const simulator = createTerminalSimulator({ ansi: false });
    const error = vi.fn();
    const terminal = createTerminal({ transport: simulator });
    terminal.addEventListener('lm-terminal-error', error);
    terminal.adapter = {
      id: 'broken',
      mount: () => {
        throw new Error('No emulator');
      },
    };
    await terminal.updateComplete;

    await vi.waitFor(() => expect(error).toHaveBeenCalled());
    expect(textOf(terminal)).toContain('No emulator');
    simulator.dispose();
  });

  it('buffers output that arrives before the adapter mounts', async () => {
    const simulator = createTerminalSimulator({ ansi: false, banner: ['Early'] });
    const terminal = document.createElement('lm-terminal') as LmTerminal;
    terminal.transport = simulator;
    document.body.append(terminal);
    await terminal.updateComplete;

    await vi.waitFor(() => expect(textOf(terminal)).toContain('Early'));
    simulator.dispose();
  });

  it('appends text chunks without rewriting the live region', async () => {
    const simulator = createTerminalSimulator({ ansi: false, banner: ['Ready'] });
    const terminal = createTerminal({ transport: simulator });
    await terminal.updateComplete;
    await vi.waitFor(() => expect(textOf(terminal)).toContain('Ready'));

    const output = surfaceOf(terminal).querySelector<HTMLElement>('[part~="output"]');
    if (!output) throw new Error('Missing output');
    const first = output.firstChild;
    const before = output.childNodes.length;

    terminal.write('echo more\r');
    await vi.waitFor(() => expect(textOf(terminal)).toContain('more'));

    expect(output.firstChild).toBe(first);
    expect(output.childNodes.length).toBeGreaterThan(before);
    simulator.dispose();
  });

  it('discards buffered output after a mount failure', async () => {
    const simulator = createTerminalSimulator({ ansi: false, banner: ['Early'] });
    const writes: string[] = [];
    const error = vi.fn();
    const ready = vi.fn();
    const terminal = document.createElement('lm-terminal') as LmTerminal;
    terminal.transport = simulator;
    terminal.adapter = {
      id: 'broken',
      mount: () => {
        throw new Error('No emulator');
      },
    };
    terminal.addEventListener('lm-terminal-error', error);
    terminal.addEventListener('lm-terminal-ready', ready);
    document.body.append(terminal);
    await terminal.updateComplete;
    await vi.waitFor(() => expect(error).toHaveBeenCalled());

    terminal.adapter = {
      id: 'ok',
      mount: () => ({ write: (data) => writes.push(data), dispose: () => {} }),
    };
    await terminal.updateComplete;
    await vi.waitFor(() => expect(ready).toHaveBeenCalled());

    expect(writes).toEqual([]);
    simulator.dispose();
  });

  it('caps the pending buffer while an adapter mounts', async () => {
    const banner = Array.from({ length: 300 }, (_, index) => `line ${index}`);
    const simulator = createTerminalSimulator({ ansi: false, banner });
    const writes: string[] = [];
    const truncate = vi.fn();
    let resolveSession: (() => void) | undefined;
    const terminal = createTerminal({
      transport: simulator,
      adapter: {
        id: 'deferred',
        mount: () =>
          new Promise((resolve) => {
            resolveSession = () =>
              resolve({ write: (data) => writes.push(data), dispose: () => {} });
          }),
      },
    });
    terminal.addEventListener('lm-terminal-truncate', truncate);
    await terminal.updateComplete;
    await vi.waitFor(() => expect(resolveSession).toBeDefined());

    resolveSession?.();
    await vi.waitFor(() => expect(writes.length).toBeGreaterThan(0));
    expect(writes.length).toBeLessThanOrEqual(256);
    expect(truncate).toHaveBeenCalledTimes(1);
    const detail = truncate.mock.lastCall?.[0]?.detail as { dropped: number };
    expect(detail.dropped).toBeGreaterThan(0);
    simulator.dispose();
  });

  it('emits plain newlines from the simulator without ANSI', async () => {
    const simulator = createTerminalSimulator({ ansi: false, banner: ['Ready'] });
    const chunks: string[] = [];
    simulator.onData((data) => chunks.push(data));

    simulator.write('help\r');
    expect(chunks.join('')).not.toContain('\r');
    simulator.dispose();
  });

  it('reports the terminal size back to the transport', async () => {
    const simulator = createTerminalSimulator({ ansi: false });
    const terminal = createTerminal({
      transport: simulator,
      adapter: {
        id: 'sized',
        mount: (_host, context) => {
          context.resize(120, 40);
          return { write: vi.fn(), dispose: vi.fn() };
        },
      },
    });
    await terminal.updateComplete;

    expect(simulator.size).toEqual({ cols: 120, rows: 40 });
    simulator.dispose();
  });
});
