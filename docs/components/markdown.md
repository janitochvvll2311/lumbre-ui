# Markdown

Status: **experimental**.

`<lm-markdown>` renders a safe Markdown preview from a neutral AST. L1 supports
paragraphs, ATX headings, fenced code, nested blockquotes, ordered and unordered
lists, thematic breaks, inline code, emphasis, links, images, autolinks, entities
and hard/soft breaks. The full matrix is in
[Markdown conformance](../markdown-conformance.md).

The parser is built in and DOM-free. Raw HTML is rendered as text; links and
images use a protocol allowlist. Fenced code is rendered with
[Code](./code.md). L2 (full CommonMark) and L3 (Lumbre enrichment) are roadmap,
not part of this release.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/components/markdown';
```

## Examples

Basic preview:

```html
<lm-markdown label="Readme"></lm-markdown>
<script type="module">
  const preview = document.querySelector('lm-markdown');
  preview.markdown = `# Release notes

- Faster previews
- **Safe** links and images

\`\`\`ts
const answer = 42;
\`\`\`
`;
</script>
```

Custom parser with the same AST:

```ts
import type { MarkdownParser } from '@lumbre-ui/components/markdown';

const parser: MarkdownParser = {
  id: 'custom',
  parse(source) {
    return [
      {
        type: 'paragraph',
        children: [{ type: 'text', value: source }],
      },
    ];
  },
};

document.querySelector('lm-markdown').parser = parser;
```

File preview integration:

```ts
import { registerFilePreviewRenderer } from '@lumbre-ui/components/file-preview';
import { createMarkdownFilePreviewRenderer } from '@lumbre-ui/components/markdown';

const dispose = registerFilePreviewRenderer(createMarkdownFilePreviewRenderer());
```

The renderer uses the `readText()` limit of `lm-file-preview`, so large files
are truncated before parsing. It is opt-in; importing `lm-markdown` alone does
not change the built-in text preview.

## API

### Attributes and properties

| Attribute  | Property   | Type             | Default     | Description                    |
| ---------- | ---------- | ---------------- | ----------- | ------------------------------ |
| `markdown` | `markdown` | `string`         | `""`        | Markdown source                |
| —          | `parser`   | `MarkdownParser` | built-in L1 | Parser override                |
| `label`    | `label`    | `string`         | `""`        | Accessible name for the region |

### Helpers

```ts
import { markdownParser, parseMarkdown } from '@lumbre-ui/components/markdown';

parseMarkdown('# Title');
markdownParser.id; // 'lumbre-l1'
```

The exported AST types are `MarkdownBlock`, `MarkdownInline` and
`MarkdownParser`.

### Events

- `lm-error` fires when a custom parser throws. The source is shown as a safe
  raw-text fallback.

### Slots

None.

### Parts

| Part          | Description                               |
| ------------- | ----------------------------------------- |
| `base`        | Preview wrapper                           |
| `content`     | Rendered document                         |
| `code`        | Fenced code block rendered with `lm-code` |
| `inline-code` | Inline code span                          |
| `fallback`    | Raw source shown when a parser throws     |

### CSS custom properties

| Property                     | Description               |
| ---------------------------- | ------------------------- |
| `--lm-markdown-gap`          | Block spacing             |
| `--lm-markdown-heading-gap`  | Space above headings      |
| `--lm-markdown-code-bg`      | Inline and fenced code bg |
| `--lm-markdown-quote-border` | Blockquote accent border  |

## Security

- The AST is rendered with Lit templates; raw HTML never reaches `innerHTML`.
- Links allow `http`, `https`, `mailto`, `tel`, `#` and relative destinations.
- Images allow `http`, `https`, relative and protocol-relative destinations.
- `javascript:`, `vbscript:` and `data:` are rejected. Unsafe links keep their
  text; unsafe images fall back to their alt text.
- External images are left to the browser; the component does not fetch them.

## Accessibility

- Headings keep the source level; the consumer is responsible for a sensible
  document outline.
- Lists, blockquotes, links and images use native semantic elements.
- Images always require alt text from the Markdown source.
- Fenced code uses the keyboard-scrollable `lm-code` surface.
- Pass `label` to expose the preview as a named region.
- The preview has no automatic focus management; it is content, not a widget.
- The component has no built-in copy; headings, links, alt text and code come
  from the Markdown source and are supplied/localized by the application.
- Lists, blockquotes and inline/fenced code use logical inline margins,
  padding and borders for RTL; `overflow-wrap: anywhere`, responsive images and
  `lm-code` keep narrow mobile containers inside the viewport.
- Forced-colors mode maps text, headings, links, quote borders and code blocks
  to `CanvasText`/`Canvas`. There are no animations or transitions, so reduced
  motion needs no override.
- A custom parser failure falls back to the raw source as escaped text, emits
  `lm-error`, and never injects HTML.

## Related

- [Markdown conformance](../markdown-conformance.md)
- [Code](./code.md)
- [File preview](./file-preview.md)
- [Agnostic content components](../agnostic-content.md)
- [API guidelines](../api-guidelines.md)
