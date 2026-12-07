import type { ReactiveController, ReactiveControllerHost } from 'lit';
import {
  ensureURLPattern,
  getURLPattern,
  type URLPatternConstructor,
  type URLPatternLike,
  type URLPatternResult,
} from './urlpattern.js';

export type RouterMode = 'history' | 'hash';
export type RouteParams = Record<string, string>;

export interface RouteContext {
  path: string;
  params: RouteParams;
  router: RouterController;
}

export interface RouteConfig {
  /** URLPattern pathname, for example `/`, `/projects/:id` or `/files/*`. */
  path: string;
  /** Optional name for generated links. */
  name?: string;
  /** Renders the route. Omit for redirect-only routes. */
  render?: (params: RouteParams, context: RouteContext) => unknown;
  /** Async work before rendering. Return `false` to try the next route. */
  enter?: (params: RouteParams, context: RouteContext) => unknown | Promise<unknown>;
  /** Redirect target; string or function. */
  redirect?: string | ((params: RouteParams, context: RouteContext) => string);
  /** Document title for this route. */
  title?: string | ((params: RouteParams, context: RouteContext) => string);
}

export interface RouterOptions {
  routes: RouteConfig[];
  /** 404 route. Its `path` is ignored. */
  fallback?: Omit<RouteConfig, 'path'> & { path?: string };
  /** Base pathname removed before matching and prefixed on navigation. */
  basePath?: string;
  /** `history` (default) or `hash`. */
  mode?: RouterMode;
  /**
   * Path used before the browser is available, for SSR or tests. Pass a
   * function to read it lazily, after the host properties are set.
   */
  initialPath?: string | (() => string);
  /**
   * `URLPattern` constructor to use. Inject one synchronously when the runtime
   * does not expose a native implementation and SSR must resolve on first render.
   */
  urlPattern?: URLPatternConstructor;
  /** Scroll to the top after navigation. Defaults to `true`. */
  scroll?: boolean;
  /** Focus a route heading or `[data-route-focus]` after navigation. Defaults to `true`. */
  focus?: boolean;
  /** Custom focus target. Defaults to the first heading or `[data-route-focus]` in the host. */
  focusTarget?: () => HTMLElement | null;
  /** Only intercept links matching this selector. Defaults to `a:not([data-router-ignore])`. */
  linkSelector?: string;
}

export interface NavigateOptions {
  replace?: boolean;
}

interface ResolvedRoute {
  route: RouteConfig | (Omit<RouteConfig, 'path'> & { path?: string });
  params: RouteParams;
  path: string;
}

function groupsOf(result: URLPatternResult | null): RouteParams {
  const params: RouteParams = {};
  for (const [key, value] of Object.entries(result?.pathname.groups ?? {})) {
    if (value !== undefined) params[key] = value;
  }
  return params;
}

/**
 * A small router controller built on `URLPattern`.
 *
 * Routes are declared once; the host renders `outlet()`. It intercepts internal
 * links, handles `popstate`, async `enter` hooks, redirects, document titles,
 * scroll and focus. `URLPattern` is native when available and polyfilled
 * conditionally otherwise.
 */
export class RouterController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement;
  private readonly options: RouterOptions;
  private readonly patterns = new Map<string, URLPatternLike>();
  private navigation = 0;
  private connected = false;
  private patternConstructor: URLPatternConstructor | undefined;
  private initialAttempted = false;
  private activeRoute: RouteConfig | (Omit<RouteConfig, 'path'> & { path?: string }) | null = null;
  private activeParams: RouteParams = {};
  private activePath = '/';
  private activeLoading = false;

  /** Resolves after `URLPattern` and the initial route are ready. */
  readonly ready: Promise<void>;

  /** Currently matched route. */
  get route(): RouteConfig | (Omit<RouteConfig, 'path'> & { path?: string }) | null {
    this.ensureInitialState();
    return this.activeRoute;
  }

  /** Current route parameters. */
  get params(): RouteParams {
    this.ensureInitialState();
    return this.activeParams;
  }

  /** Current pathname after base-path removal. */
  get path(): string {
    this.ensureInitialState();
    return this.activePath;
  }

  /** Whether an async `enter` is running. */
  get loading(): boolean {
    return this.activeLoading;
  }

  constructor(host: ReactiveControllerHost & HTMLElement, options: RouterOptions) {
    this.host = host;
    this.options = options;
    this.patternConstructor = options.urlPattern ?? getURLPattern();
    host.addController(this);
    this.ready = this.initialize();
  }

  /** Current route render result. */
  outlet(): unknown {
    this.ensureInitialState();
    return this.activeRoute?.render?.(this.activeParams, this.context);
  }

  /** Builds a URL for a route path, replacing `:params` and `*`. */
  link(path: string, params: RouteParams = {}): string {
    const filled = path.replace(/:([A-Za-z0-9_]+)|\*/g, (match, key: string | undefined) => {
      if (key && params[key] !== undefined) return encodeURIComponent(params[key]!);
      return match;
    });
    return this.withBase(filled);
  }

  /** Navigates to a path without reloading the page. */
  async goto(path: string, options: NavigateOptions = {}): Promise<void> {
    const target = this.withBase(path);
    if (typeof window !== 'undefined') {
      if (this.options.mode === 'hash') {
        const url = `#${path}`;
        if (options.replace) window.history.replaceState({}, '', url);
        else window.history.pushState({}, '', url);
      } else {
        if (options.replace) window.history.replaceState({}, '', target);
        else window.history.pushState({}, '', target);
      }
    }
    await this.resolve(this.normalizePath(path));
  }

  hostConnected(): void {
    if (typeof window === 'undefined' || this.connected) return;
    this.connected = true;
    document.addEventListener('click', this.handleClick);
    window.addEventListener('popstate', this.handlePopState);
  }

  hostDisconnected(): void {
    if (!this.connected) return;
    this.connected = false;
    document.removeEventListener('click', this.handleClick);
    window.removeEventListener('popstate', this.handlePopState);
  }

  private get context(): RouteContext {
    return { path: this.activePath, params: this.activeParams, router: this };
  }

  private async initialize(): Promise<void> {
    if (!this.patternConstructor) {
      this.patternConstructor = await ensureURLPattern();
    }
    if (typeof window === 'undefined') {
      // A function is evaluated lazily, when the host has its SSR properties.
      if (typeof this.options.initialPath !== 'function') this.ensureInitialState();
      return;
    }
    await this.resolve(this.currentPath());
  }

  /**
   * Resolves the initial route synchronously on the server when `URLPattern`
   * and an initial path are already available. This keeps the first SSR render
   * correct without awaiting `ready`.
   */
  private ensureInitialState(): void {
    if (this.initialAttempted || typeof window !== 'undefined' || !this.patternConstructor) {
      return;
    }
    const path = this.serverPath();
    if (path === undefined) return;
    this.resolveSync(path);
  }

  private serverPath(): string | undefined {
    const configured = this.options.initialPath;
    const value = typeof configured === 'function' ? configured() : configured;
    if (value !== undefined) return this.normalizePath(value);
    const location = (globalThis as { location?: { pathname: string; search?: string } }).location;
    if (location?.pathname) {
      return this.normalizePath(`${location.pathname}${location.search ?? ''}`);
    }
    return undefined;
  }

  /**
   * Synchronous match for SSR. `enter` hooks are client-side navigation work
   * and are intentionally skipped on the server; redirects are followed.
   */
  private resolveSync(path: string, depth = 0): void {
    if (!this.patternConstructor) return;
    this.initialAttempted = true;
    this.activeLoading = false;

    const pathname = path.split('?')[0] || '/';
    for (const route of this.options.routes) {
      const pattern = this.patternFor(route.path);
      if (!pattern.test({ pathname })) continue;
      const params = groupsOf(pattern.exec({ pathname }));

      if (route.redirect) {
        if (depth >= 10) {
          this.activeRoute = null;
          this.activeParams = {};
          this.activePath = path;
          return;
        }
        const target =
          typeof route.redirect === 'function'
            ? route.redirect(params, { path, params, router: this })
            : route.redirect;
        this.resolveSync(this.normalizePath(target), depth + 1);
        return;
      }

      this.activeRoute = route;
      this.activeParams = params;
      this.activePath = path;
      this.applyTitle();
      return;
    }

    this.activeRoute = this.options.fallback ?? null;
    this.activeParams = {};
    this.activePath = path;
    this.applyTitle();
  }

  private currentPath(): string {
    if (this.options.mode === 'hash') {
      return this.normalizePath(window.location.hash.slice(1) || '/');
    }
    return this.normalizePath(`${window.location.pathname}${window.location.search}`);
  }

  private normalizePath(path: string): string {
    const base = this.options.basePath ?? '';
    const withoutOrigin = path.replace(/^[a-z]+:\/\/[^/]+/i, '');
    const clean = withoutOrigin.split('#')[0] ?? '/';
    const [pathname = '/', search = ''] = clean.split('?');
    const relative = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
    return `${relative || '/'}${search ? `?${search}` : ''}`;
  }

  private withBase(path: string): string {
    const base = this.options.basePath ?? '';
    if (!base || path.startsWith(base)) return path;
    return `${base}${path.startsWith('/') ? path : `/${path}`}`;
  }

  private patternFor(path: string): URLPatternLike {
    let pattern = this.patterns.get(path);
    if (!pattern) {
      const Constructor = this.patternConstructor ?? getURLPattern();
      if (!Constructor) throw new Error('URLPattern is not available');
      pattern = new Constructor({ pathname: path });
      this.patterns.set(path, pattern);
    }
    return pattern;
  }

  private async resolve(path: string): Promise<void> {
    if (!this.patternConstructor) this.patternConstructor = await ensureURLPattern();
    this.initialAttempted = true;
    const navigation = ++this.navigation;
    this.activeLoading = true;
    this.host.requestUpdate();

    const pathname = path.split('?')[0] ?? '/';
    const matched = await this.match(pathname, navigation);
    if (navigation !== this.navigation) return;

    this.activeLoading = false;
    if (!matched) {
      this.activeRoute = null;
      this.activeParams = {};
      this.activePath = path;
      this.host.requestUpdate();
      return;
    }

    this.activeRoute = matched.route;
    this.activeParams = matched.params;
    this.activePath = path;
    this.applyTitle();
    this.host.requestUpdate();
    void this.host.updateComplete.then(() => this.afterNavigate());
  }

  private async match(pathname: string, navigation: number): Promise<ResolvedRoute | null> {
    for (const route of this.options.routes) {
      const pattern = this.patternFor(route.path);
      if (!pattern.test({ pathname })) continue;
      const params = groupsOf(pattern.exec({ pathname }));
      const context: RouteContext = { path: pathname, params, router: this };

      if (route.enter) {
        const allowed = await route.enter(params, context);
        if (navigation !== this.navigation) return null;
        if (allowed === false) continue;
      }

      if (route.redirect) {
        const target =
          typeof route.redirect === 'function' ? route.redirect(params, context) : route.redirect;
        if (navigation === this.navigation) await this.goto(target, { replace: true });
        return null;
      }

      return { route, params, path: pathname };
    }

    const fallback = this.options.fallback;
    if (!fallback) return null;
    return {
      route: fallback,
      params: {},
      path: pathname,
    };
  }

  private applyTitle(): void {
    if (typeof document === 'undefined' || !this.activeRoute) return;
    const title =
      typeof this.activeRoute.title === 'function'
        ? this.activeRoute.title(this.activeParams, this.context)
        : this.activeRoute.title;
    if (title) document.title = title;
  }

  private afterNavigate(): void {
    if (typeof window === 'undefined') return;
    if (this.options.scroll ?? true) window.scrollTo({ top: 0 });
    if (!(this.options.focus ?? true)) return;
    const target =
      this.options.focusTarget?.() ??
      this.host.querySelector<HTMLElement>('h1, [data-route-focus]');
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  private readonly handlePopState = (): void => {
    void this.resolve(this.currentPath());
  };

  private readonly handleClick = (event: MouseEvent): void => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    const link = event
      .composedPath()
      .find(
        (node): node is HTMLAnchorElement =>
          node instanceof HTMLAnchorElement &&
          node.matches(this.options.linkSelector ?? 'a:not([data-router-ignore])'),
      );
    if (
      !link ||
      link.target ||
      link.hasAttribute('download') ||
      link.getAttribute('rel') === 'external'
    ) {
      return;
    }
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin) return;
    event.preventDefault();
    void this.goto(url.pathname + url.search);
  };
}
