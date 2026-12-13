import type {
  CodeCompletionContext,
  CodeCompletionItem,
  CodeCompletionKind,
  CodeCompletionProvider,
} from './completion.js';
import {
  getLanguageProfile,
  matchCodeBlockComment,
  matchCodeLineComment,
  matchCodeString,
  type CodeLanguageProfile,
  type CodeStringRule,
} from './language-profile.js';

/** Options for the document-symbol completion helper. */
export interface DocumentSymbolOptions {
  /** Language used for extraction. Defaults to the context language. */
  language?: string;
  /** Maximum merged items. Defaults to 50. */
  limit?: number;
}

interface RawSymbol {
  label: string;
  kind: CodeCompletionKind;
  index: number;
}

const DEFAULT_LIMIT = 50;
const IDENTIFIER = /[\p{L}_$][\p{L}\p{N}_$]*/uy;
const SHELL_IDENTIFIER = /[\p{L}_][\p{L}\p{N}_]*/uy;
const CSS_IDENTIFIER = /-{0,2}[\p{L}_][\p{L}\p{N}_-]*/uy;
const CONFIG_KEY = /[\p{L}_][\p{L}\p{N}_.-]*/uy;
const NUMBER = /(?:\d+(?:\.\d+)?|\.\d+)[A-Za-z%]*/y;
const MARKUP_NAME = /[A-Za-z][\w:.-]*/y;
const MARKUP_ATTRIBUTE = /[A-Za-z_:][\w:.-]*/y;
const RAW_TEXT_ELEMENTS = new Set(['script', 'style']);

function matchAt(pattern: RegExp, code: string, index: number): string {
  pattern.lastIndex = index;
  return pattern.exec(code)?.[0] ?? '';
}

function skipString(code: string, index: number, rule: CodeStringRule): number {
  let cursor = index + rule.open.length;

  while (cursor < code.length) {
    if (rule.escape && code.charAt(cursor) === '\\') {
      cursor += 2;
      continue;
    }
    if (rule.doubled && code.startsWith(rule.close, cursor)) {
      if (code.startsWith(rule.close, cursor + rule.close.length)) {
        cursor += rule.close.length * 2;
        continue;
      }
    }
    if (code.startsWith(rule.close, cursor)) return cursor + rule.close.length;
    if (!rule.multiline && code.charAt(cursor) === '\n') return cursor;
    cursor += 1;
  }

  return code.length;
}

function collectLexicalSymbols(
  code: string,
  profile: CodeLanguageProfile,
  pattern: RegExp,
  kind: CodeCompletionKind,
): RawSymbol[] {
  const symbols: RawSymbol[] = [];
  const lineComments = profile.lineComments ?? [];
  const blockComments = profile.blockComments ?? [];
  const strings = profile.strings ?? [];
  let index = 0;

  while (index < code.length) {
    if (matchCodeLineComment(code, index, lineComments, profile.lineCommentBoundary ?? false)) {
      const end = code.indexOf('\n', index);
      index = end === -1 ? code.length : end;
      continue;
    }

    const blockComment = matchCodeBlockComment(code, index, blockComments);
    if (blockComment) {
      const end = code.indexOf(blockComment.close, index + blockComment.open.length);
      index = end === -1 ? code.length : end + blockComment.close.length;
      continue;
    }

    const string = matchCodeString(code, index, strings);
    if (string) {
      index = skipString(code, index, string);
      continue;
    }

    if (code.charAt(index) === '$') {
      let cursor = index + 1;
      const braced = code.charAt(cursor) === '{';
      if (braced) cursor += 1;
      const name = matchAt(IDENTIFIER, code, cursor);
      if (name) {
        symbols.push({ label: name, kind: 'variable', index: cursor });
        cursor += name.length;
        if (braced && code.charAt(cursor) === '}') cursor += 1;
        index = cursor;
        continue;
      }
    }

    if (
      /\d/.test(code.charAt(index)) ||
      (code.charAt(index) === '.' && /\d/.test(code.charAt(index + 1)))
    ) {
      const number = matchAt(NUMBER, code, index);
      if (number) {
        index += number.length;
        continue;
      }
    }

    const name = matchAt(pattern, code, index);
    if (name) {
      symbols.push({ label: name, kind, index });
      index += name.length;
      continue;
    }

    index += 1;
  }

  return symbols;
}

function collectMarkupSymbols(code: string): RawSymbol[] {
  const symbols: RawSymbol[] = [];
  let index = 0;

  while (index < code.length) {
    const tagStart = code.indexOf('<', index);
    if (tagStart === -1) break;

    if (code.startsWith('<!--', tagStart)) {
      const end = code.indexOf('-->', tagStart + 4);
      index = end === -1 ? code.length : end + 3;
      continue;
    }

    if (/[!/?]/.test(code.charAt(tagStart + 1))) {
      const end = code.indexOf('>', tagStart + 2);
      index = end === -1 ? code.length : end + 1;
      continue;
    }

    const closing = code.charAt(tagStart + 1) === '/';
    let cursor = tagStart + (closing ? 2 : 1);
    const name = matchAt(MARKUP_NAME, code, cursor);
    if (!name) {
      index = tagStart + 1;
      continue;
    }

    symbols.push({ label: name, kind: 'type', index: cursor });
    cursor += name.length;

    if (!closing) {
      while (cursor < code.length) {
        const character = code.charAt(cursor);
        if (character === '>') break;
        if (character === '"' || character === "'") {
          const end = code.indexOf(character, cursor + 1);
          cursor = end === -1 ? code.length : end + 1;
          continue;
        }
        if (/\s/.test(character) || character === '=') {
          cursor += 1;
          continue;
        }
        const attribute = matchAt(MARKUP_ATTRIBUTE, code, cursor);
        if (attribute) {
          symbols.push({ label: attribute, kind: 'property', index: cursor });
          cursor += attribute.length;
          continue;
        }
        cursor += 1;
      }
    }

    const tagEnd = code.indexOf('>', cursor);
    const selfClosing = tagEnd > 0 && code.charAt(tagEnd - 1) === '/';
    index = tagEnd === -1 ? code.length : tagEnd + 1;

    if (!closing && !selfClosing && RAW_TEXT_ELEMENTS.has(name.toLowerCase())) {
      const close = code.toLowerCase().indexOf(`</${name.toLowerCase()}`, index);
      index = close === -1 ? code.length : close;
    }
  }

  return symbols;
}

function symbolsFor(code: string, language: string): RawSymbol[] {
  const profile = getLanguageProfile(language);
  if (!profile || language === 'plaintext') return [];

  if (profile.markup) return collectMarkupSymbols(code);
  if (language === 'css' || language === 'scss') {
    return collectLexicalSymbols(code, profile, CSS_IDENTIFIER, 'property');
  }
  if (language === 'shell' || language === 'dockerfile' || language === 'makefile') {
    return collectLexicalSymbols(code, profile, SHELL_IDENTIFIER, 'variable');
  }
  if (['yaml', 'toml', 'ini', 'http'].includes(language)) {
    return collectLexicalSymbols(code, profile, CONFIG_KEY, 'property');
  }
  return collectLexicalSymbols(code, profile, IDENTIFIER, 'variable');
}

function rankSymbols(
  symbols: readonly RawSymbol[],
  context: CodeCompletionContext,
  limit: number,
): CodeCompletionItem[] {
  const prefix = context.prefix.toLowerCase();
  const candidates = new Map<
    string,
    { label: string; kind: CodeCompletionKind; count: number; distance: number }
  >();

  for (const symbol of symbols) {
    if (!symbol.label || symbol.label === context.prefix) continue;
    if (!symbol.label.toLowerCase().startsWith(prefix)) continue;

    const distance = Math.abs(symbol.index - context.position);
    const existing = candidates.get(symbol.label);
    if (existing) {
      existing.count += 1;
      existing.distance = Math.min(existing.distance, distance);
    } else {
      candidates.set(symbol.label, {
        label: symbol.label,
        kind: symbol.kind,
        count: 1,
        distance,
      });
    }
  }

  return [...candidates.values()]
    .sort((a, b) => a.distance - b.distance || b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit)
    .map((candidate) => ({
      label: candidate.label,
      kind: candidate.kind,
    }));
}

/**
 * Returns completion items for the identifiers and markup already present in
 * the document, filtered by the current prefix and ordered closest-first.
 */
export function documentSymbolCompletions(
  context: CodeCompletionContext,
  options: DocumentSymbolOptions = {},
): CodeCompletionItem[] {
  const language = options.language ?? context.language;
  const limit = Math.max(1, options.limit ?? DEFAULT_LIMIT);
  return rankSymbols(symbolsFor(context.value, language), context, limit);
}

/** Creates a provider that only returns document symbols. */
export function createDocumentSymbols(options: DocumentSymbolOptions = {}): CodeCompletionProvider {
  return (context) => documentSymbolCompletions(context, options);
}

/**
 * Wraps an existing completion provider to put document symbols first.
 *
 * Duplicate labels from the wrapped provider are dropped, the merged list is
 * capped at `limit` (50 by default) and provider failures degrade to document
 * symbols only.
 */
export function withDocumentSymbols(
  provider?: CodeCompletionProvider,
  options: DocumentSymbolOptions = {},
): CodeCompletionProvider {
  const limit = Math.max(1, options.limit ?? DEFAULT_LIMIT);

  return async (context) => {
    const locals = documentSymbolCompletions(
      { ...context, language: options.language ?? context.language },
      {
        ...options,
        limit,
      },
    );
    if (!provider) return locals;

    let items: readonly CodeCompletionItem[];
    try {
      items = await provider(context);
    } catch {
      items = [];
    }

    const merged = [...locals];
    const indexByLabel = new Map(merged.map((item, index) => [item.label, index]));

    for (const item of items ?? []) {
      if (!item || typeof item.label !== 'string' || item.label.length === 0) continue;
      const existing = indexByLabel.get(item.label);
      if (existing !== undefined) {
        merged[existing] = { ...merged[existing]!, ...item };
        continue;
      }
      if (merged.length >= limit) continue;
      indexByLabel.set(item.label, merged.length);
      merged.push(item);
    }

    return merged;
  };
}
