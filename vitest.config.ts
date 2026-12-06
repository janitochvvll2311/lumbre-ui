import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@lumbre-ui/core/i18n': fileURLToPath(
        new URL('./packages/core/src/i18n.ts', import.meta.url),
      ),
      '@lumbre-ui/core/modal': fileURLToPath(
        new URL('./packages/core/src/modal.ts', import.meta.url),
      ),
      '@lumbre-ui/core': fileURLToPath(new URL('./packages/core/src/index.ts', import.meta.url)),
      '@test-utils': fileURLToPath(new URL('./test-utils', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['packages/**/*.test.ts', 'test-utils/**/*.test.ts'],
    exclude: ['**/*.browser.test.ts', '**/node_modules/**', '**/dist/**'],
    restoreMocks: true,
  },
});
