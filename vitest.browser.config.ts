import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Some environments ship a runnable system Chromium but not Playwright's
// glibc build. Firefox and WebKit always use Playwright's own binaries so CI
// covers the three engines.
const systemChromium =
  process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);

const chromiumLaunchOptions = {
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  ...(systemChromium ? { executablePath: systemChromium } : {}),
};

function resolve(path: string): string {
  return fileURLToPath(new URL(path, import.meta.url));
}

export default defineConfig({
  optimizeDeps: {
    include: ['axe-core', 'lit/directives/unsafe-svg.js'],
  },
  resolve: {
    alias: {
      '@lumbre-ui/core': resolve('./packages/core/src/index.ts'),
      '@test-utils': resolve('./test-utils'),
      '@lumbre-ui/tokens/tokens.css': resolve('./packages/tokens/dist/tokens.css'),
      '@lumbre-ui/tokens/base.css': resolve('./packages/tokens/dist/base.css'),
    },
  },
  test: {
    include: ['packages/**/*.browser.test.ts'],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [
        { browser: 'chromium', provider: playwright({ launchOptions: chromiumLaunchOptions }) },
        { browser: 'firefox' },
        { browser: 'webkit' },
      ],
    },
  },
});
