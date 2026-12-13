import type { CodeLine } from './tokens.js';

/**
 * Lexical state carried between contiguous segments of the same language.
 *
 * Routed highlighters split a source into segments and delegate each one to the
 * fallback highlighter. Without this state, every segment would restart its
 * scanner, so brace-sensitive rules (for example telling SCSS declarations from
 * selectors) would break right after an interpolated literal.
 */
export interface CodeLexicalState {
  /** Nesting depth of `{` blocks. */
  braceDepth: number;
}

/**
 * Optional entry point for highlighters that can resume from shared state.
 *
 * @internal
 */
export interface CodeStatefulHighlighter {
  /** Highlights a contiguous segment while updating `state`. */
  tokenizeState?: (code: string, language: string, state: CodeLexicalState) => CodeLine[];
}
