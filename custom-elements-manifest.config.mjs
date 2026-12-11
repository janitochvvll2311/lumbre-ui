/**
 * The analyzer walks the glob in parallel, so module order follows I/O
 * completion. Sort the manifest before writing to keep `check:cem` stable.
 */
function sortManifest() {
  return {
    name: 'lumbre-sort-manifest',
    packageLinkPhase({ customElementsManifest }) {
      customElementsManifest.modules.sort((a, b) => a.path.localeCompare(b.path));

      for (const module of customElementsManifest.modules) {
        module.declarations?.sort((a, b) => a.name.localeCompare(b.name));
      }
    },
  };
}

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
  plugins: [sortManifest()],
};
