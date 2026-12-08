import { describe, expect, it } from 'vitest';
import { createId, resetIdCounter } from './id.js';

describe('createId', () => {
  it('advances a readable sequence', () => {
    resetIdCounter(0);
    expect(createId('lm-test')).toBe('lm-test-1');
    expect(createId('lm-test')).toBe('lm-test-2');
  });

  it('can be reset for server and client hydration', () => {
    resetIdCounter();
    expect(createId()).toBe('lm-1');
    resetIdCounter(41);
    expect(createId()).toBe('lm-42');
  });

  it('normalizes invalid reset values', () => {
    resetIdCounter(Number.NaN);
    expect(createId('lm-test')).toBe('lm-test-1');
    resetIdCounter(-4);
    expect(createId('lm-test')).toBe('lm-test-1');
  });
});
