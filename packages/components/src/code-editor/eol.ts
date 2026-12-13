/** Line endings supported by `lm-code-editor`. */
export type CodeEditorEol = 'lf' | 'crlf' | 'cr';

const EOLS: readonly CodeEditorEol[] = ['lf', 'crlf', 'cr'];

/** Returns whether a string is a supported line ending id. */
export function isCodeEditorEol(value: string): value is CodeEditorEol {
  return (EOLS as readonly string[]).includes(value);
}

/**
 * Detects the dominant line ending. Ties and files without breaks resolve to
 * `lf`, the browser textarea default.
 */
export function detectCodeEditorEol(value: string): CodeEditorEol {
  let crlf = 0;
  let lf = 0;
  let cr = 0;

  for (let index = 0; index < value.length; index += 1) {
    const character = value.charAt(index);
    if (character === '\r') {
      if (value.charAt(index + 1) === '\n') {
        crlf += 1;
        index += 1;
      } else {
        cr += 1;
      }
    } else if (character === '\n') {
      lf += 1;
    }
  }

  if (crlf > lf && crlf >= cr) return 'crlf';
  if (cr > lf && cr > crlf) return 'cr';
  return 'lf';
}

/** Rewrites every line ending in `value` to the requested style. */
export function convertCodeEditorEol(value: string, eol: CodeEditorEol): string {
  const normalized = value.replace(/\r\n?/g, '\n');
  if (eol === 'lf') return normalized;
  return normalized.replace(/\n/g, eol === 'crlf' ? '\r\n' : '\r');
}

/**
 * Maps an offset in `value` to the equivalent offset after converting its line
 * endings to `eol`. Offsets inside a CRLF pair map to the start of the line.
 */
export function mapCodeEditorEolOffset(value: string, offset: number, eol: CodeEditorEol): number {
  const safe = Math.max(0, Math.min(offset, value.length));
  let line = 0;
  let characters = 0;

  for (let index = 0; index < safe; index += 1) {
    const character = value.charAt(index);
    if (character === '\r') {
      if (value.charAt(index + 1) === '\n') index += 1;
      line += 1;
    } else if (character === '\n') {
      line += 1;
    } else {
      characters += 1;
    }
  }

  return characters + line * (eol === 'crlf' ? 2 : 1);
}
