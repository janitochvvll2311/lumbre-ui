// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/code';
import '@lumbre-ui/components/select';
import { registerCodeHighlighter } from '@lumbre-ui/components/code';
import { allHighlighters } from '@lumbre-ui/components/code/highlighters/all';
import { CODE_SAMPLES } from './samples.js';
import type { LmCode, LmSelect } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="code">
      <h2>Code</h2>
      <div class="demo-controls">
        <lm-select id="code-sample" label="Sample" value="typescript">
          <option value="typescript">TypeScript · main.ts</option>
          <option value="javascript">JavaScript · app.js</option>
          <option value="jsx">JSX · App.jsx</option>
          <option value="tsx">TSX · App.tsx</option>
          <option value="json">JSON · package.json</option>
          <option value="css">CSS · styles.css</option>
          <option value="html">HTML · index.html</option>
          <option value="lit">Lit · greeting.lit</option>
          <option value="shell">Shell · deploy.sh</option>
          <option value="sql">SQL · query.sql</option>
          <option value="diff">Diff · change.diff</option>
          <option value="python">Python · main.py</option>
          <option value="rust">Rust · main.rs</option>
          <option value="yaml">YAML · config.yaml</option>
          <option value="markdown">Markdown · README.md</option>
          <option value="graphql">GraphQL · schema.graphql</option>
          <option value="dockerfile">Dockerfile · Dockerfile</option>
          <option value="plaintext">Plain text · notes.txt</option>
        </lm-select>
        <lm-select id="code-layout" label="Layout" value="full">
          <option value="full">Line numbers + copy</option>
          <option value="plain">Plain</option>
          <option value="wrap">Wrap + copy</option>
        </lm-select>
      </div>
      <lm-code
        id="code-demo"
        language="typescript"
        line-numbers
        copy
        label="Code demo"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-code>
      <p id="code-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  for (const highlighter of allHighlighters) registerCodeHighlighter(highlighter);

  const codeDemo = document.querySelector<LmCode>('#code-demo');
  const codeSample = document.querySelector<LmSelect>('#code-sample');
  const codeLayout = document.querySelector<LmSelect>('#code-layout');
  const codeStatus = document.querySelector<HTMLElement>('#code-status');

  function updateCodeDemo(): void {
    if (!codeDemo || !codeSample || !codeLayout) return;
    const sample = CODE_SAMPLES[codeSample.value as keyof typeof CODE_SAMPLES];
    if (!sample) return;

    codeDemo.language = '';
    codeDemo.name = sample.name;
    codeDemo.mimeType = '';
    codeDemo.code = sample.code;
    codeDemo.lineNumbers = codeLayout.value === 'full';
    codeDemo.copy = codeLayout.value !== 'plain';
    codeDemo.wrap = codeLayout.value === 'wrap';

    if (codeStatus) {
      codeStatus.textContent = `${codeDemo.resolvedLanguage} · ${
        codeLayout.value === 'wrap' ? 'wrapped' : codeLayout.value === 'full' ? 'gutter' : 'plain'
      } · ${codeDemo.lineNumbers ? 'line numbers' : 'no line numbers'}`;
    }
  }

  for (const select of [codeSample, codeLayout]) {
    select?.addEventListener('lm-change', updateCodeDemo);
  }
  updateCodeDemo();
}
