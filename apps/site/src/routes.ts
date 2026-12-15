/** Normalizes a browser pathname by removing the deployment base path. */
export function normalizePathname(pathname: string, base: string): string {
  const prefix = base.replace(/\/+$/, '');
  let path = pathname;
  if (prefix && (path === prefix || path.startsWith(`${prefix}/`))) {
    path = path.slice(prefix.length);
  }
  path = path.replace(/\/+$/, '');
  return path || '/';
}

/** Prefixes a site route with the deployment base path. */
export function withBase(route: string, base: string): string {
  const prefix = base.replace(/\/+$/, '');
  const path = route.startsWith('/') ? route : `/${route}`;
  return `${prefix}${path}` || '/';
}
