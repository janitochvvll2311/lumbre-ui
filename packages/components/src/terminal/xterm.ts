import { msg } from '@lumbre-ui/core/i18n';
import xtermStyles from '@xterm/xterm/css/xterm.css?inline';
import type { TerminalAdapter, TerminalAdapterSession } from './terminal-types.js';

/** ANSI palette of the xterm adapter. Every slot is a CSS color. */
export interface XtermTheme {
  /** Viewport background. */
  background?: string;
  /** Default text color. */
  foreground?: string;
  /** Cursor color. */
  cursor?: string;
  /** Text selection background. */
  selectionBackground?: string;
  /** ANSI black. */
  black?: string;
  /** ANSI red. */
  red?: string;
  /** ANSI green. */
  green?: string;
  /** ANSI yellow. */
  yellow?: string;
  /** ANSI blue. */
  blue?: string;
  /** ANSI magenta. */
  magenta?: string;
  /** ANSI cyan. */
  cyan?: string;
  /** ANSI white. */
  white?: string;
  /** ANSI bright black. */
  brightBlack?: string;
  /** ANSI bright red. */
  brightRed?: string;
  /** ANSI bright green. */
  brightGreen?: string;
  /** ANSI bright yellow. */
  brightYellow?: string;
  /** ANSI bright blue. */
  brightBlue?: string;
  /** ANSI bright magenta. */
  brightMagenta?: string;
  /** ANSI bright cyan. */
  brightCyan?: string;
  /** ANSI bright white. */
  brightWhite?: string;
}

/** Options of {@link xtermAdapter}. */
export interface XtermAdapterOptions {
  /** Overrides for individual theme slots; unset slots are read from tokens. */
  theme?: XtermTheme;
  /** Font stack; defaults to the host `font-family`. */
  fontFamily?: string;
  /** Font size in pixels; defaults to the host `font-size`. */
  fontSize?: number;
  /** Line height multiplier; defaults to 1.2. */
  lineHeight?: number;
  /** Scrollback lines kept in memory. Defaults to 1000. */
  scrollback?: number;
  /** Enables xterm's accessible buffer. Defaults to `true`. */
  screenReaderMode?: boolean;
  /** Fits the terminal to its host and follows host resizes. Defaults to `true`. */
  fit?: boolean;
  /** Minimum block size of the mount, so a fit has something to measure. */
  minHeight?: string;
  /** Blinking caret. Defaults to `true`. */
  cursorBlink?: boolean;
}

/** Maps ANSI slots to design tokens, resolved against the live color scheme. */
const TOKEN_THEME: ReadonlyArray<readonly [keyof XtermTheme, readonly string[]]> = [
  ['background', ['--lm-terminal-bg', '--lm-color-surface-sunken', '#eceff4']],
  ['foreground', ['--lm-terminal-fg', '--lm-color-text', '#16181d']],
  ['cursor', ['--lm-color-text']],
  ['selectionBackground', ['--lm-color-accent-soft']],
  ['black', ['--lm-color-neutral-800']],
  ['red', ['--lm-color-danger-text']],
  ['green', ['--lm-color-success-text']],
  ['yellow', ['--lm-color-warning-text']],
  ['blue', ['--lm-color-syntax-function']],
  ['magenta', ['--lm-color-syntax-variable']],
  ['cyan', ['--lm-color-syntax-type']],
  ['white', ['--lm-color-text']],
  ['brightBlack', ['--lm-color-neutral-500']],
  ['brightRed', ['--lm-color-danger']],
  ['brightGreen', ['--lm-color-success']],
  ['brightYellow', ['--lm-color-warning']],
  ['brightBlue', ['--lm-color-accent']],
  ['brightMagenta', ['--lm-color-syntax-boolean']],
  ['brightCyan', ['--lm-color-syntax-regex']],
  ['brightWhite', ['--lm-color-text']],
];

type StyleRoot = Document | ShadowRoot;

const styleRoots = new WeakMap<StyleRoot, { style: HTMLStyleElement; count: number }>();

/**
 * Injects xterm's structural stylesheet into the root that hosts the view.
 *
 * xterm's CSS cannot cross a shadow boundary, and this adapter mounts inside
 * `lm-terminal`'s shadow root, so the stylesheet travels with the view instead
 * of relying on a global import. Reference-counted per root.
 */
function retainStyles(root: StyleRoot): void {
  const existing = styleRoots.get(root);
  if (existing) {
    existing.count += 1;
    return;
  }
  const document = root.nodeType === 9 ? (root as Document) : (root as ShadowRoot).ownerDocument;
  const style = document.createElement('style');
  style.dataset.lmXterm = '';
  style.textContent = xtermStyles;
  if (root.nodeType === 9) document.head.append(style);
  else (root as ShadowRoot).append(style);
  styleRoots.set(root, { style, count: 1 });
}

function releaseStyles(root: StyleRoot): void {
  const entry = styleRoots.get(root);
  if (!entry) return;
  entry.count -= 1;
  if (entry.count > 0) return;
  entry.style.remove();
  styleRoots.delete(root);
}

/**
 * Resolves a token against the live color scheme.
 *
 * Custom properties keep `light-dark()` unresolved, so the value is applied to
 * a probe and read back as a computed color.
 */
function resolveColor(host: HTMLElement, token: string): string | undefined {
  const computed = getComputedStyle(host);
  // An unset custom property must not reach the probe: `var()` without a
  // fallback is invalid at computed-value time and would inherit the color.
  if (!computed.getPropertyValue(token).trim()) return undefined;
  const probe = host.ownerDocument.createElement('span');
  probe.style.color = `var(${token})`;
  probe.hidden = true;
  host.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value && value !== 'rgba(0, 0, 0, 0)' ? value : undefined;
}

/** Reads the typography the host already uses. */
function hostTypography(host: HTMLElement): { fontFamily: string; fontSize: number } {
  const style = getComputedStyle(host);
  const size = Number.parseFloat(style.fontSize);
  return {
    fontFamily: style.fontFamily || 'ui-monospace, monospace',
    fontSize: Number.isFinite(size) && size > 0 ? size : 13,
  };
}

/**
 * Opt-in adapter backed by xterm.js.
 *
 * `@xterm/xterm` and `@xterm/addon-fit` are optional peers, imported on mount:
 * apps that never use this subpath do not pay for them. xterm's own stylesheet
 * is injected into the hosting root, so it also works inside a shadow root.
 *
 * The theme is read from design tokens (`--lm-terminal-bg`, `--lm-terminal-fg`
 * and the syntax/semantic palette) and overridden by `options.theme`.
 *
 * @example
 * ```ts
 * import '@xterm/xterm/css/xterm.css';
 * import { xtermAdapter } from '@lumbre-ui/components/terminal/xterm';
 *
 * terminal.adapter = xtermAdapter();
 * ```
 */
export function xtermAdapter(options: XtermAdapterOptions = {}): TerminalAdapter {
  return {
    id: 'xterm',
    async mount(host, context): Promise<TerminalAdapterSession> {
      let Terminal: typeof import('@xterm/xterm').Terminal;
      let FitAddon: typeof import('@xterm/addon-fit').FitAddon | undefined;
      try {
        const [xterm, fit] = await Promise.all([
          import('@xterm/xterm'),
          options.fit === false ? undefined : import('@xterm/addon-fit'),
        ]);
        Terminal = xterm.Terminal;
        FitAddon = fit?.FitAddon;
      } catch {
        throw new Error(
          msg('Install @xterm/xterm to use the xterm adapter.', {
            id: 'terminal.xterm.missing',
          }),
        );
      }

      const view = host.ownerDocument.createElement('div');
      view.setAttribute('part', 'xterm');
      view.style.boxSizing = 'border-box';
      view.style.blockSize = '100%';
      view.style.minBlockSize = options.minHeight ?? '12rem';
      host.append(view);
      const styleRoot = host.getRootNode() as StyleRoot;
      retainStyles(styleRoot);

      const theme: XtermTheme = {};
      for (const [slot, tokens] of TOKEN_THEME) {
        for (const token of tokens) {
          const value = token.startsWith('--') ? resolveColor(host, token) : token;
          if (value) {
            theme[slot] = value;
            break;
          }
        }
      }

      const typography = hostTypography(host);
      const terminal = new Terminal({
        theme: { ...theme, ...options.theme },
        fontFamily: options.fontFamily ?? typography.fontFamily,
        fontSize: options.fontSize ?? typography.fontSize,
        lineHeight: options.lineHeight ?? 1.2,
        scrollback: options.scrollback ?? 1000,
        screenReaderMode: options.screenReaderMode ?? true,
        cursorBlink: options.cursorBlink ?? true,
      });

      const fitAddon = FitAddon ? new FitAddon() : undefined;
      if (fitAddon) terminal.loadAddon(fitAddon);
      terminal.open(view);

      // FitAddon subtracts the emulator element's padding, so the inset lives
      // on `.xterm` instead of the mount container.
      if (terminal.element) {
        terminal.element.style.boxSizing = 'border-box';
        terminal.element.style.padding = 'var(--lm-terminal-padding, var(--lm-space-3, 0.75rem))';
      }

      let lastSize = '';
      const report = (): void => {
        const size = `${terminal.cols}x${terminal.rows}`;
        if (size === lastSize) return;
        lastSize = size;
        context.resize(terminal.cols, terminal.rows);
      };

      const refit = (): void => {
        try {
          fitAddon?.fit();
        } catch {
          // The host can be hidden (0×0); xterm reports it on the next layout.
        }
        report();
      };

      const inputDisposable = terminal.onData((data) => context.write(data));
      const resizeDisposable = terminal.onResize(() => report());
      const win = host.ownerDocument.defaultView;
      let frame = win?.requestAnimationFrame(() => refit()) ?? 0;

      const scheduleRefit = (): void => {
        if (!win) {
          refit();
          return;
        }
        // Fitting inside the observer callback mutates the observed layout and
        // triggers a "ResizeObserver loop" error; defer to the next frame.
        if (frame) win.cancelAnimationFrame(frame);
        frame = win.requestAnimationFrame(() => {
          frame = 0;
          refit();
        });
      };

      const observer =
        fitAddon && typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => scheduleRefit())
          : undefined;
      observer?.observe(host);

      return {
        write(data: string): void {
          terminal.write(data);
        },
        clear(): void {
          terminal.clear();
        },
        focus(): void {
          terminal.focus();
        },
        dispose(): void {
          if (frame) win?.cancelAnimationFrame(frame);
          observer?.disconnect();
          resizeDisposable.dispose();
          inputDisposable.dispose();
          fitAddon?.dispose();
          terminal.dispose();
          view.remove();
          releaseStyles(styleRoot);
        },
      };
    },
  };
}
