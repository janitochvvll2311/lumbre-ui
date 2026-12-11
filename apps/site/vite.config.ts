import { defineConfig, type Plugin } from 'vite';

const allowedHosts = ['lumbre.kolibsoftware.com', '.kolibsoftware.com'];
const hmrEnabled = process.env.LM_HMR === '1';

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

export default defineConfig({
  // The gateway also blocks /node_modules/*, so keep Vite's optimized
  // dependencies under a project-local path that the proxy allows.
  cacheDir: './vite-cache',
  plugins: [noImmutableCache()],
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
});
