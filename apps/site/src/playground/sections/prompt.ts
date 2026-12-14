// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/prompt';
import type { CodeDiagnostic, LmPrompt } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="prompt">
      <h2>Prompt</h2>
      <p class="muted">
        Enter submits; Shift+Enter adds a line. The row grows up to
        <code>--lm-prompt-max-height</code> and then scrolls.
      </p>
      <lm-prompt
        id="prompt-demo"
        prompt="$"
        language="shell"
        label="Shell command"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-prompt>
      <p id="prompt-status" class="muted"></p>
      <p class="muted">
        SQL REPL composition with diagnostics: the provider underlines unclosed strings and dangling
        commas. Try <code>select 'oops</code> or <code>select 1,</code>. The prompt owns no parser.
      </p>
      <lm-prompt
        id="prompt-sql"
        prompt="sql&gt;"
        language="sql"
        label="SQL statement"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-prompt>
      <p id="prompt-sql-status" class="muted"></p>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const promptDemo = document.querySelector<LmPrompt>('#prompt-demo');
  const promptStatus = document.querySelector<HTMLElement>('#prompt-status');

  if (promptDemo) {
    promptDemo.addEventListener('lm-submit', (event) => {
      if (promptStatus) {
        const detail = (event as CustomEvent<{ value: string }>).detail;
        promptStatus.textContent = `Submitted ${detail.value.length} characters`;
      }
    });
  }

  const promptSql = document.querySelector<LmPrompt>('#prompt-sql');
  const promptSqlStatus = document.querySelector<HTMLElement>('#prompt-sql-status');

  if (promptSql) {
    promptSql.diagnostics = ({ value }) => {
      const diagnostics: CodeDiagnostic[] = [];
      const quote = value.lastIndexOf("'");
      if (quote >= 0 && value.slice(0, quote).split("'").length % 2 === 1) {
        diagnostics.push({
          message: 'Unclosed string literal',
          start: quote,
          end: value.length,
        });
      }

      const trailing = value.match(/,\s*$/);
      if (trailing) {
        const start = value.length - trailing[0].length;
        diagnostics.push({
          message: 'Dangling comma',
          severity: 'warning',
          start,
          end: start + 1,
        });
      }

      return diagnostics;
    };

    promptSql.addEventListener('lm-diagnostic', (event) => {
      if (!promptSqlStatus) return;
      const detail = (event as CustomEvent<{ diagnostics: readonly unknown[] }>).detail;
      promptSqlStatus.textContent =
        detail.diagnostics.length === 0
          ? 'No diagnostics'
          : `${detail.diagnostics.length} diagnostic${detail.diagnostics.length === 1 ? '' : 's'}`;
    });
  }
}
