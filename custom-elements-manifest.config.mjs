export default {
  globs: ['packages/components/src/**/*.ts', 'packages/core/src/form-control-element.ts'],
  exclude: [
    '**/*.test.ts',
    '**/*.browser.test.ts',
    '**/*.styles.ts',
    '**/overlay-surface/**',
    '**/icon/icons.generated.ts',
  ],
  outdir: 'packages/components',
  litelement: true,
};
