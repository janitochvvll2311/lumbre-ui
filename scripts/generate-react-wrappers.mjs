import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { URL } from 'node:url';

const root = new URL('../', import.meta.url);
const manifestPath = new URL('packages/components/custom-elements.json', root);
const outputDir = new URL('packages/react/src/', root);

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

const wrappers = [];
for (const module of manifest.modules) {
  for (const declaration of module.declarations ?? []) {
    if (!declaration.customElement || !declaration.tagName) continue;
    if (!declaration.tagName.startsWith('lm-')) continue;

    const relative = module.path.split('/src/')[1];
    const entry = relative?.split('/')[0];
    if (!entry) continue;

    const events = (declaration.events ?? [])
      .map((event) => event.name)
      .filter((name) => name.startsWith('lm-'))
      .map((name) => ({
        prop: `on${name
          .split('-')
          .filter(Boolean)
          .map((part) => part[0].toUpperCase() + part.slice(1))
          .join('')}`,
        name,
      }));

    wrappers.push({
      className: declaration.name,
      tagName: declaration.tagName,
      entry,
      fileName: `${declaration.tagName.slice(3)}.ts`,
      wrapperName: declaration.name.replace(/^Lm/, ''),
      events,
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
  const eventLines = wrapper.events
    .map((event) => `    ${event.prop}: '${event.name}',`)
    .join('\n');
  const events = eventLines ? `\n  events: {\n${eventLines}\n  },` : '';
  const source = `import * as React from 'react';
import { createComponent } from '@lit/react';
import { ${wrapper.className} } from '@lumbre-ui/components/${wrapper.entry}';

/** React wrapper for \`<${wrapper.tagName}>\`. */
export const ${wrapper.wrapperName} = createComponent({
  react: React,
  tagName: '${wrapper.tagName}',
  elementClass: ${wrapper.className},
  displayName: '${wrapper.wrapperName}',${events}
});
`;
  await writeFile(join(outputDir.pathname, wrapper.fileName), source);
}

const index = `${wrappers
  .map(
    (wrapper) =>
      `export { ${wrapper.wrapperName} } from './${wrapper.fileName.replace(/\.ts$/, '.js')}';`,
  )
  .join('\n')}
`;
await writeFile(join(outputDir.pathname, 'index.ts'), index);

globalThis.console.log(`Generated ${wrappers.length} React wrappers in ${outputDir.pathname}`);
