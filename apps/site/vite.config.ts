import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const allowedHosts = ['lumbre.kolibsoftware.com', '.kolibsoftware.com'];
const hmrEnabled = process.env.LM_HMR === '1';

/** Resolves a workspace source file from the site. */
const source = (path: string): string =>
  fileURLToPath(new URL(`../../packages/${path}`, import.meta.url));

/**
 * The site consumes the packages through `package.json#exports`, which point
 * at `dist`: the production build validates the published artifacts. In dev we
 * alias to source instead, so edits are picked up without rebuilding any
 * package.
 */
function sourceAliases() {
  return [
    { find: '@lumbre-ui/core/i18n', replacement: source('core/src/i18n.ts') },
    { find: '@lumbre-ui/core/modal', replacement: source('core/src/modal.ts') },
    { find: '@lumbre-ui/core/phone', replacement: source('core/src/phone.ts') },
    { find: '@lumbre-ui/core/history', replacement: source('core/src/history.ts') },
    { find: '@lumbre-ui/core/repl', replacement: source('core/src/repl.ts') },
    { find: '@lumbre-ui/core', replacement: source('core/src/index.ts') },
    { find: '@lumbre-ui/router', replacement: source('router/src/index.ts') },
    {
      find: '@lumbre-ui/components/terminal/xterm',
      replacement: source('components/src/terminal/xterm.ts'),
    },
    {
      find: /^@lumbre-ui\/components\/(.+)$/,
      replacement: source('components/src/$1/index.ts'),
    },
    { find: '@lumbre-ui/components', replacement: source('components/src/index.ts') },
  ];
}

/**
 * The environment gateway fails on responses with `Cache-Control: immutable`.
 * Vite uses it for optimized dependencies, so downgrade it to `no-cache`.
 */
function noImmutableCache(): Plugin {
  return {
    name: 'lm-no-immutable-cache',
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        const setHeader = res.setHeader.bind(res);
        res.setHeader = ((name: string, value: number | string | readonly string[]) => {
          if (
            name.toLowerCase() === 'cache-control' &&
            typeof value === 'string' &&
            value.includes('immutable')
          ) {
            return setHeader(name, 'no-cache');
          }
          return setHeader(name, value);
        }) as typeof res.setHeader;
        next();
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  // The gateway also blocks /node_modules/*, so keep Vite's optimized
  // dependencies under a project-local path that the proxy allows.
  cacheDir: './vite-cache',
  plugins: [noImmutableCache()],
  resolve: command === 'serve' ? { alias: sourceAliases() } : undefined,
  server: {
    host: '0.0.0.0',
    port: 5179,
    strictPort: true,
    allowedHosts,
    // Mobile browsers suspend the page while the native file picker is open.
    // On resume, the HMR client can trigger a full reload and discard the
    // selection. Keep HMR off by default; use `bun run dev:hmr` on desktop.
    hmr: hmrEnabled,
  },
  preview: {
    host: '0.0.0.0',
    port: 5179,
    strictPort: true,
    allowedHosts,
  },
}));
