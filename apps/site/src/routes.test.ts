import { describe, expect, it } from 'vitest';
import { normalizePathname, withBase } from './routes.js';

describe('site base paths', () => {
  it('normalizes paths for the root deployment', () => {
    expect(normalizePathname('/', '/')).toBe('/');
    expect(normalizePathname('/docs/', '/')).toBe('/docs');
    expect(normalizePathname('/docs', '/')).toBe('/docs');
    expect(withBase('/', '/')).toBe('/');
    expect(withBase('/docs', '/')).toBe('/docs');
  });

  it('normalizes paths for the GitHub Pages base path', () => {
    expect(normalizePathname('/lumbre-ui/', '/lumbre-ui/')).toBe('/');
    expect(normalizePathname('/lumbre-ui', '/lumbre-ui/')).toBe('/');
    expect(normalizePathname('/lumbre-ui/docs', '/lumbre-ui/')).toBe('/docs');
    expect(normalizePathname('/lumbre-ui/docs/', '/lumbre-ui/')).toBe('/docs');
    expect(normalizePathname('/other/docs', '/lumbre-ui/')).toBe('/other/docs');
    expect(withBase('/', '/lumbre-ui/')).toBe('/lumbre-ui/');
    expect(withBase('/docs', '/lumbre-ui/')).toBe('/lumbre-ui/docs');
  });
});
