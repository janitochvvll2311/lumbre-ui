import type { ReactiveController, ReactiveControllerHost } from 'lit';
import {
  ensureURLPattern,
  getURLPattern,
  type URLPatternConstructor,
  type URLPatternLike,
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
  /** Path used before the browser is available, for SSR or tests. */
  initialPath?: string;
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

  /** Resolves after `URLPattern` and the initial route are ready. */
  readonly ready: Promise<void>;

  /** Currently matched route. */
  route: RouteConfig | (Omit<RouteConfig, 'path'> & { path?: string }) | null = null;
  /** Current route parameters. */
  params: RouteParams = {};
  /** Current pathname after base-path removal. */
  path = '/';
  /** Whether an async `enter` is running. */
  loading = false;

  constructor(host: ReactiveControllerHost & HTMLElement, options: RouterOptions) {
    this.host = host;
    this.options = options;
    host.addController(this);
    this.ready = this.initialize();
  }

  /** Current route render result. */
  outlet(): unknown {
    return this.route?.render?.(this.params, this.context);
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
    return { path: this.path, params: this.params, router: this };
  }

  private async initialize(): Promise<void> {
    this.patternConstructor = await ensureURLPattern();
    if (typeof window === 'undefined') {
      if (!this.route && this.options.initialPath) {
        await this.resolve(this.normalizePath(this.options.initialPath));
      }
      return;
    }
    await this.resolve(this.currentPath());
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
    const navigation = ++this.navigation;
    this.loading = true;
    this.host.requestUpdate();

    const pathname = path.split('?')[0] ?? '/';
    const matched = await this.match(pathname, navigation);
    if (navigation !== this.navigation) return;

    this.loading = false;
    if (!matched) {
      this.route = null;
      this.params = {};
      this.path = path;
      this.host.requestUpdate();
      return;
    }

    this.route = matched.route;
    this.params = matched.params;
    this.path = path;
    this.applyTitle();
    this.host.requestUpdate();
    void this.host.updateComplete.then(() => this.afterNavigate());
  }

  private async match(pathname: string, navigation: number): Promise<ResolvedRoute | null> {
    for (const route of this.options.routes) {
      const pattern = this.patternFor(route.path);
      if (!pattern.test({ pathname })) continue;
      const params = pattern.exec({ pathname })?.pathname.groups ?? {};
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
    if (typeof document === 'undefined' || !this.route) return;
    const title =
      typeof this.route.title === 'function'
        ? this.route.title(this.params, this.context)
        : this.route.title;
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
