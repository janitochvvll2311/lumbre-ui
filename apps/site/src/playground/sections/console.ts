// Generated from the playground demo sections. Each module owns its imports.
import '@lumbre-ui/components/button';
import '@lumbre-ui/components/console';
import type { LmButton, LmConsole } from '@lumbre-ui/components';

const markup = `
    <section class="section" data-page="console">
      <h2>Console</h2>
      <div class="demo-controls">
        <lm-button id="console-write" variant="outline">Write sample</lm-button>
        <lm-button id="console-clear" variant="outline">Clear</lm-button>
      </div>
      <lm-console
        id="console-demo"
        label="Console demo"
        style="margin-block-start: var(--lm-space-4)"
      ></lm-console>
    </section>

`;

export function render(): string {
  return markup;
}

export function setup(): void {
  const consoleDemo = document.querySelector<LmConsole>('#console-demo');
  const consoleWrite = document.querySelector<LmButton>('#console-write');
  const consoleClear = document.querySelector<LmButton>('#console-clear');

  if (consoleDemo) {
    consoleDemo.lines = [
      { text: '$ bun run test', level: 'info' },
      { text: '1141 passed, 0 failed', level: 'success' },
      { text: '1 snapshot outdated', level: 'warning' },
      { text: 'Build failed: missing export', level: 'error' },
    ];
  }

  consoleWrite?.addEventListener('click', () => {
    consoleDemo?.write('Sample line', 'info');
  });
  consoleClear?.addEventListener('click', () => consoleDemo?.clear());
}
