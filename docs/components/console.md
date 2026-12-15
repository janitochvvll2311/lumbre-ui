# Console

Status: **experimental**.

`<lm-console>` is a read-only technical output surface for logs and command
results. It keeps severity per line, announces additions through a polite live
region and scrolls to the newest line.

It is not a terminal: it does not interpret ANSI escapes, host a PTY or accept
input. Compose it with `lm-prompt` (see the REPL recipe) when input is needed,
and keep ANSI or PTY sessions in a dedicated terminal surface.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/console';
```

## Examples

Declarative lines:

```html
<lm-console max-lines="200"></lm-console>
```

```ts
const output = document.querySelector('lm-console');
output.lines = [
  { text: 'bun run test', level: 'info' },
  { text: '1141 passed', level: 'success' },
  { text: '1 snapshot outdated', level: 'warning' },
  { text: 'Build failed', level: 'error' },
];
```

Imperative output:

```ts
output.write('Installing dependencies');
output.write('Done in 3s', 'success');
output.clear();
```

## API

| Attribute     | Property     | Type                     | Default | Description                            |
| ------------- | ------------ | ------------------------ | ------- | -------------------------------------- |
| —             | `lines`      | `readonly ConsoleLine[]` | `[]`    | Current output                         |
| `max-lines`   | `maxLines`   | `number`                 | `1000`  | Retained lines; `<= 0` keeps all       |
| `auto-scroll` | `autoScroll` | `boolean`                | `true`  | Scroll to the newest line              |
| `label`       | `label`      | `string`                 | `""`    | Accessible name of the output region   |
| `empty`       | `empty`      | `string`                 | `""`    | Message shown while there are no lines |

`ConsoleLine` is `{ text: string; level?: 'info' | 'success' | 'warning' | 'error' }`.

Methods:

- `write(text, level?)` appends one line and trims the oldest when `maxLines` is reached.
- `clear()` removes every line and emits `lm-clear`.

Parts: `base`, `line`, `text`, `empty`.

Output scrolls inside an internal [`lm-scrollbar`](./scrollbar.md), so the
themed scrollbar tokens apply. Paddings: `--lm-console-padding` (default
`0.75rem`); height cap: `--lm-console-max-height` (default `18rem`).

Events: `lm-clear` after `clear()` empties the output.

## Behavior

- Text is always rendered as text; HTML is escaped.
- Unknown levels fall back to `info`.
- Direct assignment to `lines` is trimmed to `maxLines` on update.
- The scroll viewport is focusable so keyboard users can scroll it.

## Accessibility

- The output region uses `role="log"` with `aria-live="polite"`.
- Non-info lines include a visible localized prefix (`Warning:`, `Error:`), so
  severity is not encoded by color alone.
- `label` names the region; the default "Console output" is localized through
  `msg()` and updates with locale changes (`Salida de consola` in Spanish).
- Empty-state text and level prefixes are localized too (`Sin salida todavía`,
  `Éxito`, `Aviso`, `Error`, `Información`); line text itself is application
  data rendered as text.
- Lines wrap with `pre-wrap` and `overflow-wrap: anywhere`, so output stays
  readable in narrow and RTL containers while `lm-scrollbar` remains focusable.
- Forced-colors mode maps borders, focus and line/empty text to
  `CanvasText`/`Highlight`. The component has no animations or transitions, so
  reduced motion needs no override.

## Related

- [Code editor](./code-editor.md)
- [Code](./code.md)
- [Alert](./alert.md)
