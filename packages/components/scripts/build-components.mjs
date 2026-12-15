import { build } from 'vite';
import config from '../vite.config.ts';

const resolved =
  typeof config === 'function' ? await config({ command: 'build', mode: 'production' }) : config;
const lib = resolved.build.lib;
const names = Object.keys(lib.entry);
const plugins = resolved.plugins ?? [];
const jsPlugins = plugins.filter(
  (plugin) => !(plugin && typeof plugin === 'object' && plugin.name === 'unplugin-dts'),
);

for (const [index, name] of names.entries()) {
  await build({
    ...resolved,
    configFile: false,
    logLevel: 'warn',
    plugins: index === 0 ? plugins : jsPlugins,
    build: {
      ...resolved.build,
      emptyOutDir: index === 0,
      lib: {
        ...lib,
        entry: { [name]: lib.entry[name] },
      },
    },
  });
}

globalThis.console.log(`Built ${names.length} component entries.`);
