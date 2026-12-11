import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { URL } from 'node:url';

const root = new URL('../', import.meta.url);
const manifestPath = new URL('packages/components/custom-elements.json', root);
const outputDir = new URL('packages/vue/src/', root);

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

const wrappers = [];
for (const module of manifest.modules) {
  for (const declaration of module.declarations ?? []) {
    if (!declaration.customElement || !declaration.tagName) continue;
    if (!declaration.tagName.startsWith('lm-')) continue;

    const relative = module.path.split('/src/')[1];
    const entry = relative?.split('/')[0];
    if (!entry) continue;

    wrappers.push({
      className: declaration.name,
      tagName: declaration.tagName,
      entry,
      fileName: `${declaration.tagName.slice(3)}.ts`,
      wrapperName: declaration.name.replace(/^Lm/, ''),
    });
  }
}

wrappers.sort((a, b) => a.wrapperName.localeCompare(b.wrapperName));

await mkdir(outputDir, { recursive: true });
for (const file of await readdir(outputDir)) {
  if (file.endsWith('.ts') && !file.endsWith('.test.ts')) {
    await rm(join(outputDir.pathname, file), { force: true });
  }
}

for (const wrapper of wrappers) {
  const source = `import { assignSlotNodes, type Slots } from '@lit-labs/vue-utils/wrapper-utils.js';
import { defineComponent, h } from 'vue';
import '@lumbre-ui/components/${wrapper.entry}';
import type { ${wrapper.className} } from '@lumbre-ui/components/${wrapper.entry}';

/** Vue wrapper for \`<${wrapper.tagName}>\`. */
export const ${wrapper.wrapperName} = defineComponent({
  name: '${wrapper.wrapperName}',
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    return () => h('${wrapper.tagName}', attrs, assignSlotNodes(slots as Slots));
  },
});

/** Element instance type for \`<${wrapper.tagName}>\`. */
export type ${wrapper.wrapperName}Element = ${wrapper.className};
`;
  await writeFile(join(outputDir.pathname, wrapper.fileName), source);
}

const index = `${wrappers
  .map(
    (wrapper) =>
      `export { ${wrapper.wrapperName}, type ${wrapper.wrapperName}Element } from './${wrapper.fileName.replace(/\.ts$/, '.js')}';`,
  )
  .join('\n')}
`;
await writeFile(join(outputDir.pathname, 'index.ts'), index);

globalThis.console.log(`Generated ${wrappers.length} Vue wrappers in ${outputDir.pathname}`);
