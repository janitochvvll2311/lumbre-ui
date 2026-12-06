import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// In CI always use Playwright's pinned Chromium so the matrix checks the
// expected engine. Locally, allow an explicit CHROMIUM_PATH or a system
// Chromium for hosts where Playwright's glibc build cannot run.
const systemChromium =
  process.env.CHROMIUM_PATH ??
  (!process.env.CI && existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);

if (systemChromium) {
  console.log(`[vitest] Chromium executable: ${systemChromium}`);
}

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
      '@lumbre-ui/core/i18n': resolve('./packages/core/src/i18n.ts'),
      '@lumbre-ui/core/modal': resolve('./packages/core/src/modal.ts'),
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
