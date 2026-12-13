import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { codeTokenStyles } from './token.styles.js';

interface TokenValue {
  light: string;
  dark: string;
}

interface TokenNode {
  $value: string;
  $extensions?: Record<string, string>;
}

interface TokenSource {
  semantic: Record<string, TokenNode>;
}

const SOURCE = JSON.parse(readFileSync('packages/tokens/src/tokens.json', 'utf8')) as TokenSource;

const NON_TEXT_PROPERTIES = new Set([
  'bg',
  'border',
  'copy-hover',
  'gutter-bg',
  'header-bg',
  'radius',
]);

function lookup(path: string): TokenNode {
  const value = path
    .split('.')
    .reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], SOURCE);

  if (!value || typeof value !== 'object' || !('$value' in value)) {
    throw new Error(`Unknown token: ${path}`);
  }

  return value as TokenNode;
}

function resolveColor(value: string): string {
  const reference = /^\{(.+)\}$/.exec(value);
  if (!reference?.[1]) return value;
  return resolveColor(lookup(reference[1]).$value);
}

function tokenValue(name: string): TokenValue {
  const node = SOURCE.semantic[name];
  if (!node) throw new Error(`Unknown semantic token: ${name}`);

  return {
    light: resolveColor(node.$value),
    dark: resolveColor(node.$extensions?.['dev.lumbre.dark'] ?? node.$value),
  };
}

function luminance(hex: string): number {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrast(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

describe('code token contrast', () => {
  it('keeps every syntax color at AA contrast on the code surface', () => {
    const background = tokenValue('surface-sunken');
    const declarations = [
      ...codeTokenStyles.cssText.matchAll(/--lm-code-([a-z-]+):\s*var\(--lm-color-([a-z-]+)/g),
    ];
    expect(declarations.length).toBeGreaterThan(0);

    for (const declaration of declarations) {
      const [, property, tokenName] = declaration;
      if (!property || !tokenName || NON_TEXT_PROPERTIES.has(property)) continue;

      const color = tokenValue(tokenName);

      expect(
        contrast(color.light, background.light),
        `--lm-code-${property} light`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrast(color.dark, background.dark),
        `--lm-code-${property} dark`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('maps each syntax role to its own semantic token', () => {
    expect(codeTokenStyles.cssText).toContain('--lm-code-keyword: var(--lm-color-syntax-keyword');
    expect(codeTokenStyles.cssText).toContain('--lm-code-type: var(--lm-color-syntax-type');
    expect(codeTokenStyles.cssText).toContain('--lm-code-function: var(--lm-color-syntax-function');
    expect(codeTokenStyles.cssText).toContain('--lm-code-boolean: var(--lm-color-syntax-boolean');
    expect(codeTokenStyles.cssText).toContain('--lm-code-constant: var(--lm-color-syntax-constant');
    expect(codeTokenStyles.cssText).toContain(
      '--lm-code-attribute: var(--lm-color-syntax-attribute',
    );
    expect(codeTokenStyles.cssText).toContain('--lm-code-meta: var(--lm-color-syntax-meta');
  });
});
