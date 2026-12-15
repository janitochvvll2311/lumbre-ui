import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { CommandHistory } from '@lumbre-ui/core/history';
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
  /** Renders the matched child. Returns `undefined` on leaf routes. */
  outlet: () => unknown;
}

export interface RouteConfig {
  /** URLPattern pathname, for example `/`, `/projects/:id` or `/files/*`. */
  path: string;
  /** Optional name for generated links. */
  name?: string;
  /** Renders the route. Omit for redirect-only routes or layout routes. */
  render?: (params: RouteParams, context: RouteContext) => unknown;
  /** Async work before rendering. Return `false` to try the next route. */
  enter?: (params: RouteParams, context: RouteContext) => unknown | Promise<unknown>;
  /** Redirect target; string or function. */
  redirect?: string | ((params: RouteParams, context: RouteContext) => string);
  /** Document title for this route. Inherited by children without a title. */
  title?: string | ((params: RouteParams, context: RouteContext) => string);
  /** Child routes. Their paths are relative to this route. */
  children?: RouteConfig[];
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
  /**
   * Keeps navigation in memory and records each `goto()` as one reversible
   * step. With history enabled the URL is always updated with `replaceState`,
   * so the browser back and forward buttons do not add entries; call
   * `back()` and `forward()` instead.
   */
  history?: boolean;
}

export interface NavigateOptions {
  replace?: boolean;
}

type FallbackRoute = Omit<RouteConfig, 'path'> & { path?: string };
type MatchedRoute = RouteConfig | FallbackRoute;

interface RouteBranch {
  chain: RouteConfig[];
  path: string;
}

interface ResolvedRoute {
  chain: RouteConfig[];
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

function trimLeadingSlashes(value: string): string {
  let start = 0;
  while (start < value.length && value.charCodeAt(start) === 47) start += 1;
  return value.slice(start);
}

function trimTrailingSlashes(value: string): string {
  let end = value.length;
  while (end > 0 && value.charCodeAt(end - 1) === 47) end -= 1;
  return value.slice(0, end);
}

function joinPath(parent: string, child: string): string {
  if (!child || child === '/') return parent || '/';
  const base = parent === '/' ? '' : trimTrailingSlashes(parent);
  return `${base}/${trimLeadingSlashes(child)}`;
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
  private branchesCache: RouteBranch[] | null = null;
  private activeChain: RouteConfig[] | null = null;
  private activeParams: RouteParams = {};
  private activePath = '/';
  private activeLoading = false;
  private readonly memoryHistory = new CommandHistory<string>();

  /** Resolves after `URLPattern` and the initial route are ready. */
  readonly ready: Promise<void>;

  /** Currently matched leaf route. */
  get route(): MatchedRoute | null {
    this.ensureInitialState();
    return this.activeChain?.at(-1) ?? null;
  }

  /** Matched route chain, from the root layout to the leaf. */
  get chain(): RouteConfig[] {
    this.ensureInitialState();
    return this.activeChain ?? [];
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

  /** Whether {@link back} has a recorded route. Only with `history` enabled. */
  get canGoBack(): boolean {
    return this.options.history === true && this.memoryHistory.canUndo;
  }

  /** Whether {@link forward} has a recorded route. Only with `history` enabled. */
  get canGoForward(): boolean {
    return this.options.history === true && this.memoryHistory.canRedo;
  }

  /**
   * Navigates to the previous recorded route without touching the browser
   * back stack. Does nothing unless `history` is enabled.
   */
  async back(): Promise<void> {
    await this.travel('undo');
  }

  /**
   * Navigates to the next recorded route without touching the browser forward
   * stack. Does nothing unless `history` is enabled.
   */
  async forward(): Promise<void> {
    await this.travel('redo');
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
    const chain = this.activeChain;
    if (!chain) return undefined;
    return this.renderFrom(chain, 0, this.activePath, this.activeParams);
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
    const normalized = this.normalizePath(path);
    if (typeof window !== 'undefined') {
      if (this.options.history) {
        this.writeUrl(path);
        if (options.replace) {
          this.replaceNavigation(normalized);
        } else {
          this.recordNavigation(this.activePath, normalized);
        }
      } else if (this.options.mode === 'hash') {
        const url = `#${path}`;
        if (options.replace) window.history.replaceState({}, '', url);
        else window.history.pushState({}, '', url);
      } else {
        if (options.replace) window.history.replaceState({}, '', target);
        else window.history.pushState({}, '', target);
      }
    }
    await this.resolve(normalized);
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

  private contextFor(
    chain: RouteConfig[],
    index: number,
    path: string,
    params: RouteParams,
  ): RouteContext {
    return {
      path,
      params,
      router: this,
      outlet: () => this.renderFrom(chain, index + 1, path, params),
    };
  }

  private renderFrom(
    chain: RouteConfig[],
    index: number,
    path: string,
    params: RouteParams,
  ): unknown {
    const route = chain[index];
    if (!route) return undefined;
    const context = this.contextFor(chain, index, path, params);
    if (route.render) return route.render(params, context);
    return this.renderFrom(chain, index + 1, path, params);
  }

  private branches(): RouteBranch[] {
    if (this.branchesCache) return this.branchesCache;
    const branches: RouteBranch[] = [];
    const visit = (routes: RouteConfig[], parentPath: string, parentChain: RouteConfig[]): void => {
      for (const route of routes) {
        const path = joinPath(parentPath, route.path);
        const chain = [...parentChain, route];
        if (route.children?.length) visit(route.children, path, chain);
        else branches.push({ chain, path });
      }
    };
    visit(this.options.routes, '', []);
    this.branchesCache = branches;
    return branches;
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
    for (const branch of this.branches()) {
      const pattern = this.patternFor(branch.path);
      if (!pattern.test({ pathname })) continue;
      const params = groupsOf(pattern.exec({ pathname }));

      const redirectIndex = branch.chain.findIndex((route) => route.redirect !== undefined);
      if (redirectIndex >= 0) {
        if (depth >= 10) {
          this.activeChain = null;
          this.activeParams = {};
          this.activePath = path;
          return;
        }
        const redirectRoute = branch.chain[redirectIndex]!;
        const target =
          typeof redirectRoute.redirect === 'function'
            ? redirectRoute.redirect(
                params,
                this.contextFor(branch.chain, redirectIndex, path, params),
              )
            : redirectRoute.redirect!;
        this.resolveSync(this.normalizePath(target), depth + 1);
        return;
      }

      this.activeChain = branch.chain;
      this.activeParams = params;
      this.activePath = path;
      this.applyTitle();
      return;
    }

    this.activeChain = this.options.fallback ? [this.options.fallback as RouteConfig] : null;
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

  private writeUrl(path: string): void {
    if (typeof window === 'undefined') return;
    const url = this.options.mode === 'hash' ? `#${path}` : this.withBase(path);
    window.history.replaceState({}, '', url);
  }

  private recordNavigation(previous: string, next: string): void {
    if (previous === next) return;
    this.memoryHistory.execute({ apply: () => next, revert: () => previous }, previous);
    this.host.requestUpdate();
  }

  /**
   * Mirrors `replaceState`: the current entry now points at `next` and the redo
   * stack is discarded, so forward never resurrects a replaced path.
   */
  private replaceNavigation(next: string): void {
    const previous = this.activePath;
    this.memoryHistory.discardFuture();
    if (previous === next) return;
    this.memoryHistory.amend((entry) => ({ apply: () => next, revert: entry.revert }));
    this.host.requestUpdate();
  }

  private async travel(direction: 'undo' | 'redo'): Promise<void> {
    if (!this.options.history) return;
    const current = this.activePath;
    const target =
      direction === 'undo' ? this.memoryHistory.undo(current) : this.memoryHistory.redo(current);
    if (target === current) return;
    this.writeUrl(target);
    await this.resolve(this.normalizePath(target));
    this.host.requestUpdate();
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
      this.activeChain = null;
      this.activeParams = {};
      this.activePath = path;
      this.host.requestUpdate();
      return;
    }

    this.activeChain = matched.chain;
    this.activeParams = matched.params;
    this.activePath = path;
    this.applyTitle();
    this.host.requestUpdate();
    void this.host.updateComplete.then(() => this.afterNavigate());
  }

  private async match(pathname: string, navigation: number): Promise<ResolvedRoute | null> {
    for (const branch of this.branches()) {
      const pattern = this.patternFor(branch.path);
      if (!pattern.test({ pathname })) continue;
      const params = groupsOf(pattern.exec({ pathname }));

      let allowed = true;
      for (let index = 0; index < branch.chain.length; index++) {
        const route = branch.chain[index]!;
        if (!route.enter) continue;
        const result = await route.enter(
          params,
          this.contextFor(branch.chain, index, pathname, params),
        );
        if (navigation !== this.navigation) return null;
        if (result === false) {
          allowed = false;
          break;
        }
      }
      if (!allowed) continue;

      const redirectIndex = branch.chain.findIndex((route) => route.redirect !== undefined);
      if (redirectIndex >= 0) {
        const redirectRoute = branch.chain[redirectIndex]!;
        const target =
          typeof redirectRoute.redirect === 'function'
            ? redirectRoute.redirect(
                params,
                this.contextFor(branch.chain, redirectIndex, pathname, params),
              )
            : redirectRoute.redirect!;
        if (navigation === this.navigation) await this.goto(target, { replace: true });
        return null;
      }

      return { chain: branch.chain, params, path: pathname };
    }

    const fallback = this.options.fallback;
    if (!fallback) return null;
    return {
      chain: [fallback as RouteConfig],
      params: {},
      path: pathname,
    };
  }

  private applyTitle(): void {
    if (typeof document === 'undefined' || !this.activeChain) return;
    for (let index = this.activeChain.length - 1; index >= 0; index--) {
      const route = this.activeChain[index]!;
      if (route.title === undefined) continue;
      const title =
        typeof route.title === 'function'
          ? route.title(
              this.activeParams,
              this.contextFor(this.activeChain, index, this.activePath, this.activeParams),
            )
          : route.title;
      if (title) {
        document.title = title;
        return;
      }
    }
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
    if (this.options.history) {
      this.memoryHistory.clear();
      this.host.requestUpdate();
    }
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
