export { LmTerminal } from './terminal.js';
export type {
  TerminalAdapter,
  TerminalAdapterContext,
  TerminalAdapterSession,
  TerminalErrorDetail,
  TerminalReadyDetail,
  TerminalTransport,
  TerminalTruncateDetail,
} from './terminal-types.js';
export { textAdapter } from './text-adapter.js';
export {
  createTerminalSimulator,
  type TerminalSimulator,
  type TerminalSimulatorOptions,
} from './simulator.js';
