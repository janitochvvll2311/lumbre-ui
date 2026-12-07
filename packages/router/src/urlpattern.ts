export interface URLPatternResult {
  pathname: {
    groups: Record<string, string | undefined>;
  };
}

export interface URLPatternLike {
  test(input: { pathname: string }): boolean;
  exec(input: { pathname: string }): URLPatternResult | null;
}

export interface URLPatternConstructor {
  new (init: { pathname: string }): URLPatternLike;
}

type URLPatternGlobal = typeof globalThis & {
  URLPattern?: URLPatternConstructor;
};

let polyfillPromise: Promise<URLPatternConstructor> | undefined;

/** Returns the native or already loaded `URLPattern` constructor. */
export function getURLPattern(): URLPatternConstructor | undefined {
  return (globalThis as URLPatternGlobal).URLPattern;
}

/**
 * Ensures `URLPattern` is available, loading `urlpattern-polyfill` only when
 * the native implementation is missing.
 */
export async function ensureURLPattern(): Promise<URLPatternConstructor> {
  const current = getURLPattern();
  if (current) return current;

  polyfillPromise ??= import('urlpattern-polyfill').then(() => {
    const loaded = getURLPattern();
    if (!loaded) throw new Error('urlpattern-polyfill did not install URLPattern');
    return loaded;
  });

  return polyfillPromise;
}
