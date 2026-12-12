/** Inline Markdown node. */
export type MarkdownInline =
  | { type: 'text'; value: string }
  | { type: 'strong'; children: MarkdownInline[] }
  | { type: 'emph'; children: MarkdownInline[] }
  | { type: 'code'; value: string }
  | {
      type: 'link';
      destination: string;
      title: string;
      children: MarkdownInline[];
    }
  | { type: 'image'; destination: string; title: string; alt: string }
  | { type: 'softbreak' }
  | { type: 'hardbreak' }
  | { type: 'html'; value: string };

/** Block Markdown node. */
export type MarkdownBlock =
  | { type: 'paragraph'; children: MarkdownInline[] }
  | { type: 'heading'; depth: 1 | 2 | 3 | 4 | 5 | 6; children: MarkdownInline[] }
  | { type: 'code'; language: string; value: string }
  | { type: 'blockquote'; children: MarkdownBlock[] }
  | {
      type: 'list';
      ordered: boolean;
      start: number;
      tight: boolean;
      items: MarkdownBlock[][];
    }
  | { type: 'thematicBreak' }
  | { type: 'html'; value: string }
  | { type: 'unknown'; value: string };

/** Pluggable Markdown parser. */
export interface MarkdownParser {
  /** Unique identifier. */
  id: string;
  /** Parses a Markdown source into the neutral AST. */
  parse(source: string): MarkdownBlock[];
}
