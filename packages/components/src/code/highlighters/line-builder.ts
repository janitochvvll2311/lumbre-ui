import type { CodeLine, CodeTokenType } from '../tokens.js';

/** Accumulates tokens while keeping one token line per source line. */
export class CodeLineBuilder {
  readonly lines: CodeLine[] = [[]];

  push(type: CodeTokenType, value: string): void {
    if (!value) return;
    const line = this.lines[this.lines.length - 1]!;
    const previous = line[line.length - 1];
    if (previous && previous.type === type) previous.value += value;
    else line.push({ type, value });
  }

  pushMultiline(type: CodeTokenType, value: string): void {
    const parts = value.split('\n');
    parts.forEach((part, index) => {
      this.push(type, part);
      if (index < parts.length - 1) this.newline();
    });
  }

  append(lines: readonly CodeLine[]): void {
    lines.forEach((tokens, index) => {
      if (index > 0) this.newline();
      for (const token of tokens) this.push(token.type, token.value);
    });
  }

  newline(): void {
    this.lines.push([]);
  }
}
