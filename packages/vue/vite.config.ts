import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

const src = fileURLToPath(new URL('./src', import.meta.url));
const wrappers = readdirSync(src)
  .filter((file) => file.endsWith('.ts') && file !== 'index.ts' && !file.endsWith('.test.ts'))
  .map((file) => file.replace(/\.ts$/, ''));

export default defineConfig({
  plugins: [
    dts({
      include: ['src'],
      exclude: ['**/*.test.ts'],
      entryRoot: 'src',
      pathsToAliases: false,
      outDir: 'dist',
      insertTypesEntry: true,
    }),
  ],
  build: {
    lib: {
      entry: Object.fromEntries([
        ['index', fileURLToPath(new URL('./src/index.ts', import.meta.url))],
        ...wrappers.map((name) => [
          name,
          fileURLToPath(new URL(`./src/${name}.ts`, import.meta.url)),
        ]),
      ]),
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: [
        'vue',
        /^vue\//,
        '@lit-labs/vue-utils',
        /^@lit-labs\/vue-utils\//,
        '@lumbre-ui/components',
        /^@lumbre-ui\/components\//,
        'lit',
        /^lit\//,
      ],
    },
    sourcemap: true,
    emptyOutDir: true,
    target: 'es2022',
  },
});
