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
    include: [
      'axe-core',
      'lit/directives/repeat.js',
      'lit/directives/unsafe-svg.js',
      'react',
      'react-dom/client',
      '@lit/react',
    ],
  },
  resolve: {
    alias: [
      { find: '@lumbre-ui/core/i18n', replacement: resolve('./packages/core/src/i18n.ts') },
      { find: '@lumbre-ui/core/modal', replacement: resolve('./packages/core/src/modal.ts') },
      { find: '@lumbre-ui/core/phone', replacement: resolve('./packages/core/src/phone.ts') },
      { find: '@lumbre-ui/core', replacement: resolve('./packages/core/src/index.ts') },
      {
        find: /^@lumbre-ui\/components\/(.+)$/,
        replacement: resolve('./packages/components/src/$1/index.ts'),
      },
      {
        find: '@lumbre-ui/components',
        replacement: resolve('./packages/components/src/index.ts'),
      },
      { find: '@test-utils', replacement: resolve('./test-utils') },
      {
        find: '@lumbre-ui/tokens/tokens.css',
        replacement: resolve('./packages/tokens/dist/tokens.css'),
      },
      {
        find: '@lumbre-ui/tokens/base.css',
        replacement: resolve('./packages/tokens/dist/base.css'),
      },
    ],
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
