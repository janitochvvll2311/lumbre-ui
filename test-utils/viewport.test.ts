import { afterEach, describe, expect, it } from 'vitest';
import { resetViewport, setViewport } from './viewport.js';

afterEach(() => {
  resetViewport();
});

describe('viewport helpers', () => {
  it('pins the effective viewport mode', () => {
    setViewport('tablet');
    expect(document.documentElement.dataset.viewport).toBe('tablet');
  });

  it('clears both halves of the viewport contract on reset', () => {
    document.documentElement.dataset.viewportMode = 'mobile';
    setViewport('desktop');

    resetViewport();

    expect(document.documentElement.dataset.viewport).toBeUndefined();
    expect(document.documentElement.dataset.viewportMode).toBeUndefined();
  });

  it('treats setViewport(null) as a full reset', () => {
    document.documentElement.dataset.viewportMode = 'tablet';
    setViewport('mobile');

    setViewport(null);

    expect(document.documentElement.dataset.viewport).toBeUndefined();
    expect(document.documentElement.dataset.viewportMode).toBeUndefined();
  });
});
