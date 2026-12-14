# Router

Status: **experimental**.

`@lumbre-ui/router` provides a small `RouterController` for Lit apps. It matches routes with the standard `URLPattern` API, intercepts same-origin links, handles `popstate`, async `enter` hooks, redirects, titles, scroll and focus.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import { RouterController } from '@lumbre-ui/router';
```

## Examples

```lit
import { html, LitElement } from 'lit';
import { RouterController } from '@lumbre-ui/router';

class AppShell extends LitElement {
  private readonly router = new RouterController(this, {
    routes: [
      { path: '/', title: 'Home', render: () => html`<h1>Home</h1>` },
      {
        path: '/projects/:id',
        title: ({ id }) => `Project ${id}`,
        render: ({ id }) => html`<h1>Project ${id}</h1>`,
      },
    ],
    fallback: { title: 'Not found', render: () => html`<h1>Not found</h1>` },
  });

  render() {
    return html`
      <nav>
        <a href="/">Home</a>
        <a href="/projects/42">Project 42</a>
      </nav>
      ${this.router.outlet()}
    `;
  }
}
```

Internal links are intercepted by default. Use `data-router-ignore` to opt out, or pass `linkSelector` to restrict interception:

```ts
new RouterController(this, {
  routes,
  linkSelector: 'a[data-router-link]',
});
```

Navigation and links:

```ts
await router.goto('/projects/42');
router.link('/projects/:id', { id: '42' }); // "/projects/42"
```

Async work before rendering:

```lit
{
  path: '/reports',
  enter: async () => {
    await import('./reports-page.js');
  },
  render: () => html`<reports-page></reports-page>`,
}
```

Return `false` from `enter` to skip the route. Redirects use `redirect`:

```ts
{ path: '/old', redirect: '/new' }
```

## Nested routes

`children` composes layouts. Child paths are relative to the parent, and all params of the branch are merged into one object; use unique group names across a branch.

```lit
{
  path: '/projects',
  title: 'Projects',
  enter: () => loadProjects(),
  render: (_params, { outlet }) => html`
    <h1>Projects</h1>
    <nav>…</nav>
    ${outlet()}
  `,
  children: [
    { path: '', render: () => html`<p>All projects</p>` },
    {
      path: ':id',
      title: ({ id }) => `Project ${id}`,
      render: ({ id }) => html`<h2>Project ${id}</h2>`,
    },
  ],
}
```

- Branches match depth-first in declaration order.
- `enter` runs from the parent to the child; returning `false` at any level skips the whole branch.
- A `redirect` at any level redirects the branch.
- The closest title from the leaf upwards wins, so children inherit the parent title.
- An index child (`path: ''` or `'/'`) makes the parent path match. A parent with children and no index child only acts as a layout.
- `router.route` is the leaf route and `router.chain` exposes the matched chain.

## URLPattern

`URLPattern` is used natively when available. In older browsers the controller loads `urlpattern-polyfill` automatically before the first match, so the polyfill is not downloaded when the browser already supports the API.

The controller exposes `ready`; render or await it when you need the initial route:

```ts
await router.ready;
```

## SSR

The initial route is resolved **synchronously** on the server when `URLPattern` and `initialPath` are available. The first server render already contains the matched route, so no `await router.ready` is needed before rendering.

```ts
const router = new RouterController(host, {
  initialPath: requestUrl.pathname,
  routes,
});
```

In Lit SSR, element properties are set after the constructor. Pass `initialPath` as a function so the router reads it lazily, during the first render:

```ts
class AppShell extends LitElement {
  static properties = {
    initialPath: { type: String, attribute: 'initial-path' },
  };

  initialPath = '/';

  private readonly router = new RouterController(this, {
    initialPath: () => this.initialPath,
    routes,
  });

  render() {
    return this.router.outlet();
  }
}
```

```lit
const markup = collectResultSync(render(html`<app-shell initial-path="/projects/42"></app-shell>`));
```

If the server runtime has no native `URLPattern` (for example Node before 23), inject the constructor instead of relying on the async polyfill load:

```ts
import { URLPattern } from 'urlpattern-polyfill/urlpattern';

new RouterController(host, {
  urlPattern: URLPattern,
  initialPath: requestUrl.pathname,
  routes,
});
```

This keeps SSR render synchronous. `await ensureURLPattern()` also works if called once at server startup, but it installs the polyfill globally.

On the server, `enter` hooks are skipped: they are client-side navigation work. Access control and data loading must run in the server framework, or again on the client after hydration. Redirects declared with `redirect` are followed synchronously.

## API

### RouterController

| Member                       | Type                     | Description                                       |
| ---------------------------- | ------------------------ | ------------------------------------------------- |
| `route`                      | `RouteConfig \| null`    | Current leaf route                                |
| `chain`                      | `RouteConfig[]`          | Matched chain, from the root layout to the leaf   |
| `params`                     | `Record<string, string>` | Current URLPattern groups                         |
| `path`                       | `string`                 | Current path and search                           |
| `loading`                    | `boolean`                | An async `enter` is running                       |
| `ready`                      | `Promise<void>`          | Resolves after `URLPattern` and the initial route |
| `outlet()`                   | `unknown`                | Renders the current route                         |
| `goto(path, { replace? })`   | `Promise<void>`          | Navigates without reloading                       |
| `link(path, params?)`        | `string`                 | Builds a URL from a route pattern                 |
| `back()` / `forward()`       | `Promise<void>`          | Travels the in-memory history (`history` mode)    |
| `canGoBack` / `canGoForward` | `boolean`                | Availability of the in-memory history             |

### RouterOptions

| Option         | Type                        | Default                       | Description                                           |
| -------------- | --------------------------- | ----------------------------- | ----------------------------------------------------- |
| `routes`       | `RouteConfig[]`             | —                             | Ordered route list                                    |
| `fallback`     | Route config                | —                             | 404 route                                             |
| `basePath`     | `string`                    | `""`                          | Base pathname                                         |
| `mode`         | `history \| hash`           | `history`                     | History mode                                          |
| `initialPath`  | `string \| (() => string)`  | —                             | Initial path for SSR/tests; a function is read lazily |
| `urlPattern`   | `URLPatternConstructor`     | native `URLPattern`           | Injected constructor for synchronous SSR              |
| `scroll`       | `boolean`                   | `true`                        | Scroll to top after navigation                        |
| `focus`        | `boolean`                   | `true`                        | Focus the first heading or `[data-route-focus]`       |
| `focusTarget`  | `() => HTMLElement \| null` | —                             | Custom focus target, including shadow DOM             |
| `linkSelector` | `string`                    | `a:not([data-router-ignore])` | Links to intercept                                    |
| `history`      | `boolean`                   | `false`                       | In-memory back/forward through `CommandHistory`       |

### Navigation history

With `history` enabled the router records each `goto()` as one reversible step
in a `CommandHistory` from `@lumbre-ui/core/history`. The URL is updated with
`replaceState`, so the browser back and forward buttons add no entries; use
`back()` and `forward()` and bind UI to `canGoBack` and `canGoForward`. The host
re-renders after each step. Navigations with `{ replace: true }`, including
redirects, update the path without recording, amend the current step to the new
path and drop the forward stack, so `forward()` never resurrects a replaced
route. `popstate` clears the memory stack to stay in sync with the browser.

### RouteConfig

| Field      | Type                                    | Description                                           |
| ---------- | --------------------------------------- | ----------------------------------------------------- |
| `path`     | `string`                                | URLPattern pathname                                   |
| `name`     | `string`                                | Optional route name                                   |
| `render`   | `(params, context) => unknown`          | Route template; omit for layouts or redirects         |
| `enter`    | async hook                              | Work before rendering; `false` skips the whole branch |
| `redirect` | `string \| (params, context) => string` | Redirect target                                       |
| `title`    | `string \| (params, context) => string` | Document title; inherited by children                 |
| `children` | `RouteConfig[]`                         | Child routes with paths relative to this route        |

### RouteContext

| Field    | Type               | Description                       |
| -------- | ------------------ | --------------------------------- |
| `path`   | `string`           | Current path and search           |
| `params` | `RouteParams`      | Params of the matched branch      |
| `router` | `RouterController` | The controller instance           |
| `outlet` | `() => unknown`    | Renders the matched child, if any |

## Accessibility

- After navigation the controller scrolls to the top and focuses the first heading or `[data-route-focus]` inside the host.
- Use a real `<h1>` per route and keep the focus target inside the light DOM, or provide `focusTarget` for shadow DOM.
- Internal links remain native anchors, so middle-click and modifier keys are preserved.
- The router does not trap focus or change the page landmark structure.

## Related

- [Core](./core.md)
- [Accessibility](./accessibility.md)
- [ADR 0005](./adr/0005-router.md)
