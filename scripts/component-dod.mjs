/* global console, process */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const exists = (path) => existsSync(join(root, path));
const checkOnly = process.argv.includes('--check');

const manifest = JSON.parse(read('packages/components/custom-elements.json'));
const tagInfo = new Map();
for (const module of manifest.modules) {
  for (const declaration of module.declarations ?? []) {
    if (declaration.customElement && declaration.tagName && !tagInfo.has(declaration.tagName)) {
      tagInfo.set(declaration.tagName, module.path);
    }
  }
}
const sortedTags = [...tagInfo.keys()].sort();

function keysOfObject(source, marker) {
  const start = source.indexOf(marker);
  if (start === -1) return new Set();
  const rest = source.slice(start);
  const end = rest.indexOf('\n};');
  const body = end === -1 ? rest : rest.slice(0, end);
  const keys = new Set();
  for (const line of body.split('\n')) {
    const match = line.match(/^ {2}(?:'([^']+)'|([a-z][a-z0-9-]*)):\s*/);
    if (match) keys.add(match[1] ?? match[2]);
  }
  return keys;
}

const previewSource = read('apps/site/src/docs/previews.ts');
const previewKeys = keysOfObject(previewSource, 'export const COMPONENT_PREVIEWS');
const componentPageSource = read('apps/site/src/docs/component-pages.ts');
const playgroundMapSource = componentPageSource.slice(
  componentPageSource.indexOf('export const PLAYGROUND_SECTION_BY_SLUG'),
  componentPageSource.indexOf('/** Returns the component slug'),
);
const playgroundMap = new Map();
for (const line of playgroundMapSource.split('\n')) {
  const match = line.match(/^ {2}(?:'([^']+)'|([a-z][a-z0-9-]*)):\s*'([^']+)',/);
  if (match) playgroundMap.set(match[1] ?? match[2], match[3]);
}
const loaderSource = read('apps/site/src/playground/loaders.ts');
const loaderKeys = keysOfObject(loaderSource, 'export const SECTION_LOADERS');
const sizeBudgets = new Map(
  JSON.parse(read('.size-limit.json')).map((entry) => [entry.name, entry.limit]),
);
const ssrFixtureSource = read('test-utils/ssr-fixture-manifest.ts');

const existingDod = exists('docs/component-dod.md') ? read('docs/component-dod.md') : '';
const checkedManual = new Set(
  [...existingDod.matchAll(/^- \[x\] `(lm-[^`]+)`/gm)].map((match) => match[1]),
);

function extractPlaygroundPages(source) {
  const pages = [];
  let index = 0;
  while ((index = source.indexOf('pages:', index)) !== -1) {
    const start = source.indexOf('[', index);
    if (start === -1) break;
    let depth = 0;
    let end = start;
    for (let cursor = start; cursor < source.length; cursor += 1) {
      if (source[cursor] === '[') depth += 1;
      else if (source[cursor] === ']') {
        depth -= 1;
        if (depth === 0) {
          end = cursor;
          break;
        }
      }
    }
    const block = source.slice(start + 1, end);
    for (const match of block.matchAll(/id:\s*'([^']+)'/g)) pages.push(match[1]);
    index = end + 1;
  }
  return pages;
}

const registrySource = read('apps/site/src/playground/registry.ts');
const activePlaygroundPages = extractPlaygroundPages(registrySource);
const sectionComponents = new Map();
for (const [slug, section] of playgroundMap) {
  const tags = sectionComponents.get(section) ?? [];
  tags.push(`lm-${slug}`);
  sectionComponents.set(section, tags);
}
for (const tags of sectionComponents.values()) tags.sort();

const REQUIRED_DOC_SECTIONS = [
  ['status', /Status:\s*\*\*(experimental|beta|stable|deprecated)\*\*/],
  ['examples', /^## Example(?:s)?\b/m],
  ['api', /^## API\b/m],
  [
    'accessibility',
    /^## (?:Accessibility|Keyboard and accessibility|Accessibility and security)\b/m,
  ],
  ['related', /^## Related\b/m],
];

const rows = [];
const manualRows = [];

for (const tag of sortedTags) {
  const slug = tag.replace(/^lm-/, '');
  const docPath = `docs/components/${slug}.md`;
  const doc = exists(docPath) ? read(docPath) : '';
  const missingDocSections = REQUIRED_DOC_SECTIONS.filter(([, pattern]) => !pattern.test(doc)).map(
    ([name]) => name,
  );
  const preview = previewKeys.has(slug);
  const playgroundSection = playgroundMap.get(slug);
  const playground = Boolean(playgroundSection && loaderKeys.has(playgroundSection));
  const sourceDir = dirname(tagInfo.get(tag));
  let testFiles = [];
  if (exists(sourceDir)) {
    testFiles = readdirSync(join(root, sourceDir));
  }
  const unit = testFiles.some(
    (file) => file.endsWith('.test.ts') && !file.endsWith('.browser.test.ts'),
  );
  const browserFiles = testFiles.filter((file) => file.endsWith('.browser.test.ts'));
  const browser = browserFiles.length > 0;
  const axe = browserFiles.some((file) => {
    const source = read(join(sourceDir, file));
    return source.includes('expectAxeClean') || source.includes('axe.run');
  });
  const ssr = ssrFixtureSource.includes(`tag: '${tag}'`);
  const ownBudget = sizeBudgets.has(tag);
  const parentTag = `lm-${basename(sourceDir)}`;
  const parentBudget = !ownBudget && sizeBudgets.has(parentTag);
  const size = ownBudget || parentBudget;
  const sizeLabel = ownBudget
    ? sizeBudgets.get(tag)
    : parentBudget
      ? `${sizeBudgets.get(parentTag)} (parent)`
      : '';
  const wrappers = exists(`packages/react/src/${slug}.ts`) && exists(`packages/vue/src/${slug}.ts`);

  const pending = [];
  if (missingDocSections.length) pending.push(`docs: ${missingDocSections.join(', ')}`);
  if (!doc) pending.push('docs page');
  if (!preview) pending.push('default preview');
  if (!playground) pending.push('playground mapping');
  if (!unit) pending.push('unit test');
  if (!browser) pending.push('browser test');
  else if (!axe) pending.push('axe coverage');
  if (!ssr) pending.push('SSR fixture');
  if (!size) pending.push('size budget');
  if (!wrappers) pending.push('wrappers');

  rows.push({
    tag,
    doc: Boolean(doc) && missingDocSections.length === 0,
    preview,
    playground,
    unit,
    browser,
    axe,
    ssr,
    size: sizeLabel,
    wrappers,
    pending,
  });
  manualRows.push(tag);
}

const mark = (value) => (value ? '✓' : '—');

const table = [
  '| Component | Docs | Preview | Playground | Unit | Browser | Axe | SSR | Size | Wrappers | Pending |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...rows.map(
    (row) =>
      `| \`${row.tag}\` | ${mark(row.doc)} | ${mark(row.preview)} | ${mark(row.playground)} | ${mark(
        row.unit,
      )} | ${mark(row.browser)} | ${mark(row.axe)} | ${mark(row.ssr)} | ${
        row.size ? `✓ ${row.size}` : '—'
      } | ${mark(row.wrappers)} | ${row.pending.length ? row.pending.join('; ') : '—'} |`,
  ),
].join('\n');

const manual = manualRows
  .map(
    (tag) =>
      `- [${checkedManual.has(tag) ? 'x' : ' '}] \`${tag}\` — keyboard/focus, screen reader/ARIA, RTL, reduced motion, forced colors, locales, visual states and responsive viewports.`,
  )
  .join('\n');

const incomplete = rows.filter((row) => row.pending.length > 0);
const complete = rows.length - incomplete.length;

const retirementRows = activePlaygroundPages.map((pageId) => {
  const components = sectionComponents.get(pageId) ?? [];
  const done = components.filter((tag) => checkedManual.has(tag)).length;
  return {
    pageId,
    components,
    done,
    ready: components.length > 0 && done === components.length,
  };
});
const readyToRetire = retirementRows.filter((row) => row.ready).map((row) => row.pageId);
const retirementTable = [
  '| Standalone playground entry | Gating components | Manual DoD |',
  '| --- | --- | --- |',
  ...retirementRows.map((row) =>
    row.components.length === 0
      ? `| \`${row.pageId}\` | — (non-component demo) | removed with \`/playground\` |`
      : `| \`${row.pageId}\` | ${row.components.map((tag) => `\`${tag}\``).join(', ')} | ${row.done}/${row.components.length} |`,
  ),
].join('\n');

const markdown = `# Component Definition of Done checklist

Status: **audit**. Each row records the repository evidence for one public custom
element. Manual checks are listed per component after the matrix; an unchecked
manual box means the audit still needs a human pass before \`1.0\`.

## Criteria

| Gate | Evidence |
| --- | --- |
| Docs | Page under \`docs/components/\` with status, examples, API, accessibility and related links. |
| Preview | Default live example configured in \`apps/site/src/docs/previews.ts\` and mounted after the page title. |
| Playground | Configuration playground mapped in \`apps/site/src/docs/component-pages.ts\` and rendered before related links. |
| Unit | Unit test file next to the component source. |
| Browser | Browser test file next to the component source. |
| Axe | Browser test runs \`expectAxeClean()\` or \`axe.run()\`. |
| SSR | Fixture entry in \`test-utils/ssr-fixture-manifest.ts\`. |
| Size | Budget in \`.size-limit.json\` (subcomponents may inherit the parent entry budget). |
| Wrappers | React and Vue wrappers generated for the element. |
| Manual | Keyboard, screen reader, RTL, reduced motion, forced colors, locales, visual states and responsive modes. |

## Automated evidence matrix

\`${complete}/${rows.length}\` components have no automated gaps. Regenerate this
file with \`node scripts/component-dod.mjs\` after changing tests, docs or
playground mappings.

${table}

## Manual audit checklist

Mark a component with \`[x]\` only after the manual gates are audited. The
checkbox state is preserved when this file is regenerated.

${manual}

## Playground retirement

The live playground is part of every component page under \`/docs\`. The
standalone \`/playground\` route is transitional: as soon as all components
backing one of its entries complete the manual checklist, remove that entry from
\`PLAYGROUND_GROUPS\` in \`apps/site/src/playground/registry.ts\`. Keep the
section module and loader because the docs page still embeds that section. When
no entries remain, remove \`/playground\` and its shell/route completely.

${retirementTable}
`;

const outputPath = join(root, 'docs/component-dod.md');
if (checkOnly) {
  const current = exists('docs/component-dod.md') ? read('docs/component-dod.md') : '';
  if (current !== markdown) {
    console.error('docs/component-dod.md is out of date. Run "node scripts/component-dod.mjs".');
    process.exit(1);
  }
  if (readyToRetire.length > 0) {
    console.error(
      `Remove completed entries from PLAYGROUND_GROUPS: ${readyToRetire.join(', ')}. ` +
        'Their docs pages already include the embedded playground.',
    );
    process.exit(1);
  }
  console.log(`Component DoD checklist is up to date (${complete}/${rows.length} automated).`);
} else {
  writeFileSync(outputPath, markdown);
  console.log(`Generated docs/component-dod.md (${complete}/${rows.length} automated).`);
  if (readyToRetire.length > 0) {
    console.warn(
      `Playground entries ready to retire: ${readyToRetire.join(', ')}. ` +
        'Remove them from PLAYGROUND_GROUPS and rerun this script.',
    );
  }
}
