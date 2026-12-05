import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const systemChromium =
  process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);

export default defineConfig({
  optimizeDeps: {
    include: ['axe-core', 'lit/directives/unsafe-svg.js'],
  },
  resolve: {
    alias: {
      '@lumbre-ui/core': fileURLToPath(new URL('./packages/core/src/index.ts', import.meta.url)),
      '@test-utils': fileURLToPath(new URL('./test-utils', import.meta.url)),
      '@lumbre-ui/tokens/tokens.css': fileURLToPath(
        new URL('./packages/tokens/dist/tokens.css', import.meta.url),
      ),
      '@lumbre-ui/tokens/base.css': fileURLToPath(
        new URL('./packages/tokens/dist/base.css', import.meta.url),
      ),
    },
  },
  test: {
    include: ['packages/**/*.browser.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({
        launchOptions: {
          ...(systemChromium ? { executablePath: systemChromium } : {}),
          args: ['--no-sandbox', '--disable-dev-shm-usage'],
        },
      }),
      instances: [{ browser: 'chromium' }],
    },
  },
});
