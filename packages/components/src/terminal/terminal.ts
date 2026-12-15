import { html, type PropertyValues } from 'lit';
import { defineElement, LumbreElement } from '@lumbre-ui/core';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import type {
  TerminalAdapter,
  TerminalAdapterSession,
  TerminalErrorDetail,
  TerminalReadyDetail,
  TerminalTransport,
  TerminalTruncateDetail,
} from './terminal-types.js';
import { textAdapter } from './text-adapter.js';
import { terminalStyles } from './terminal.styles.js';

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message || error.name;
  return String(error);
}

/** Maximum chunks kept while an adapter or transport is being replaced. */
const PENDING_LIMIT = 256;

/**
 * A thin ANSI/PTY host with an injected transport and a pluggable adapter.
 *
 * The component ships no PTY, WebSocket or emulator: it forwards input to the
 * transport, output to the adapter and size changes back to the transport. The
 * built-in text adapter renders plain text; `@lumbre-ui/components/terminal/xterm`
 * adds ANSI emulation with xterm.js as an optional peer.
 *
 * It is output-only: input belongs to the transport. Use the xterm adapter for
 * interactive sessions; the built-in text adapter is a read-only fallback.
 *
 * @summary ANSI/PTY terminal host with injected transport and adapter.
 *
 * @customElement lm-terminal
 *
 * @part base - Outer region.
 * @part surface - Adapter mount point.
 * @part output - Text adapter output.
 * @part xterm - xterm adapter view.
 *
 * @fires lm-terminal-ready - Emitted after an adapter mounts.
 * @fires lm-terminal-error - Emitted when an adapter fails to mount. Detail:
 * `{ message }`.
 * @fires lm-terminal-truncate - Emitted when the pending buffer drops output
 * while an adapter mounts. Detail: `{ dropped }`.
 */
export class LmTerminal extends LumbreElement {
  static styles = terminalStyles;

  static properties = {
    transport: { attribute: false },
    adapter: { attribute: false },
    label: { type: String },
  };

  /** Transport that reads and writes the session. */
  declare transport: TerminalTransport | undefined;
  /** Adapter that renders the session. Defaults to the built-in text adapter. */
  declare adapter: TerminalAdapter | undefined;
  /** Accessible name of the terminal region. */
  declare label: string;

  private session: TerminalAdapterSession | undefined;
  private unsubscribe: (() => void) | undefined;
  private mountToken = 0;
  private pending: string[] = [];
  private pendingDropped = 0;
  private initialUpdate = true;
  private hasRendered = false;

  constructor() {
    super();
    this.transport = undefined;
    this.adapter = undefined;
    this.label = '';
    enableLocaleUpdates(this);
  }

  /** Forwards raw input to the transport. */
  write(data: string): void {
    this.transport?.write(data);
  }

  /** Focuses the adapter surface. */
  override focus(options?: FocusOptions): void {
    if (this.session?.focus) {
      this.session.focus();
      return;
    }
    this.surface?.focus(options);
  }

  /** Clears the adapter viewport. */
  clear(): void {
    this.session?.clear?.();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasRendered) return;
    this.syncTransport();
    void this.mount();
  }

  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    this.hasRendered = true;
    this.syncTransport();
    void this.mount();
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const initial = this.initialUpdate;
    this.initialUpdate = false;
    if (initial) return;
    if (changed.has('adapter')) void this.mount();
    if (changed.has('transport')) this.syncTransport();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.session?.dispose();
    this.session = undefined;
    this.mountToken += 1;
  }

  private get surface(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part~="surface"]');
  }

  private syncTransport(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.pending = [];
    this.pendingDropped = 0;
    const transport = this.transport;
    if (!transport) return;
    this.unsubscribe = transport.onData((data) => {
      if (this.session) {
        this.session.write(data);
        return;
      }
      this.pending.push(data);
      if (this.pending.length > PENDING_LIMIT) {
        this.pending.shift();
        this.pendingDropped += 1;
      }
    });
  }

  private async mount(): Promise<void> {
    const surface = this.surface;
    if (!surface) return;

    const token = (this.mountToken += 1);
    this.session?.dispose();
    this.session = undefined;

    const adapter = this.adapter ?? textAdapter();
    try {
      const session = await adapter.mount(surface, {
        write: (data) => this.transport?.write(data),
        resize: (cols, rows) => this.transport?.resize?.(cols, rows),
      });
      if (token !== this.mountToken) {
        session.dispose();
        return;
      }
      this.session = session;
      const dropped = this.pendingDropped;
      this.pendingDropped = 0;
      if (dropped > 0) {
        this.emit('lm-terminal-truncate', {
          dropped,
        } satisfies TerminalTruncateDetail);
      }
      for (const chunk of this.pending.splice(0)) session.write(chunk);
      this.emit('lm-terminal-ready', { adapter: adapter.id } satisfies TerminalReadyDetail);
    } catch (error) {
      if (token !== this.mountToken) return;
      this.pending = [];
      this.pendingDropped = 0;
      surface.replaceChildren();
      surface.textContent = messageOf(error);
      this.emit('lm-terminal-error', { message: messageOf(error) } satisfies TerminalErrorDetail);
    }
  }

  protected render() {
    return html`<div
      part="base"
      class="base"
      role="group"
      aria-label=${this.label || msg('Terminal', { id: 'terminal.label' })}
    >
      <div part="surface" class="surface"></div>
    </div>`;
  }
}

defineElement('lm-terminal', LmTerminal);

declare global {
  interface HTMLElementTagNameMap {
    'lm-terminal': LmTerminal;
  }
}
