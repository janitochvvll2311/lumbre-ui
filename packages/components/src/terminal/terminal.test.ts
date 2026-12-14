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

  it('exposes the transport history', async () => {
    const simulator = createTerminalSimulator({ ansi: false });
    const terminal = createTerminal({ transport: simulator });
    await terminal.updateComplete;

    expect(terminal.history).toBe(simulator.history);
    terminal.write('help\r');
    await vi.waitFor(() => expect(simulator.commands).toEqual(['help']));

    terminal.history?.add('manual');
    expect(terminal.history?.entries()).toEqual(['help', 'manual']);
    simulator.dispose();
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

    expect((terminal.shadowRoot?.activeElement as HTMLElement | null)?.getAttribute('part')).toBe(
      'output',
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
