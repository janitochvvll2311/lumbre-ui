# Router

Status: **experimental**.

`@lumbre-ui/router` provides a small `RouterController` for Lit apps. It matches routes with the standard `URLPattern` API, intercepts same-origin links, handles `popstate`, async `enter` hooks, redirects, titles, scroll and focus.

## Installation

```ts
import '@lumbre-ui/tokens/tokens.css';
import { RouterController } from '@lumbre-ui/router';
```

## Examples

```ts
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

```ts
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

## URLPattern

`URLPattern` is used natively when available. In older browsers the controller loads `urlpattern-polyfill` automatically before the first match, so the polyfill is not downloaded when the browser already supports the API.

The controller exposes `ready`; render or await it when you need the initial route:

```ts
await router.ready;
```

For SSR, call `await ensureURLPattern()` before rendering and pass `initialPath`; the route shell can then be rendered synchronously.

## API

### RouterController

| Member                     | Type                     | Description                                       |
| -------------------------- | ------------------------ | ------------------------------------------------- |
| `route`                    | `RouteConfig \| null`    | Current route                                     |
| `params`                   | `Record<string, string>` | Current URLPattern groups                         |
| `path`                     | `string`                 | Current path and search                           |
| `loading`                  | `boolean`                | An async `enter` is running                       |
| `ready`                    | `Promise<void>`          | Resolves after `URLPattern` and the initial route |
| `outlet()`                 | `unknown`                | Renders the current route                         |
| `goto(path, { replace? })` | `Promise<void>`          | Navigates without reloading                       |
| `link(path, params?)`      | `string`                 | Builds a URL from a route pattern                 |

### RouterOptions

| Option         | Type                        | Default                       | Description                                     |
| -------------- | --------------------------- | ----------------------------- | ----------------------------------------------- |
| `routes`       | `RouteConfig[]`             | —                             | Ordered route list                              |
| `fallback`     | Route config                | —                             | 404 route                                       |
| `basePath`     | `string`                    | `""`                          | Base pathname                                   |
| `mode`         | `history \| hash`           | `history`                     | History mode                                    |
| `initialPath`  | `string`                    | —                             | Initial path for SSR/tests                      |
| `scroll`       | `boolean`                   | `true`                        | Scroll to top after navigation                  |
| `focus`        | `boolean`                   | `true`                        | Focus the first heading or `[data-route-focus]` |
| `focusTarget`  | `() => HTMLElement \| null` | —                             | Custom focus target, including shadow DOM       |
| `linkSelector` | `string`                    | `a:not([data-router-ignore])` | Links to intercept                              |

### RouteConfig

| Field      | Type                                    | Description                                    |
| ---------- | --------------------------------------- | ---------------------------------------------- |
| `path`     | `string`                                | URLPattern pathname                            |
| `name`     | `string`                                | Optional route name                            |
| `render`   | `(params, context) => unknown`          | Route template                                 |
| `enter`    | async hook                              | Work before rendering; `false` skips the route |
| `redirect` | `string \| (params, context) => string` | Redirect target                                |
| `title`    | `string \| (params, context) => string` | Document title                                 |

## Accessibility

- After navigation the controller scrolls to the top and focuses the first heading or `[data-route-focus]` inside the host.
- Use a real `<h1>` per route and keep the focus target inside the light DOM, or provide `focusTarget` for shadow DOM.
- Internal links remain native anchors, so middle-click and modifier keys are preserved.
- The router does not trap focus or change the page landmark structure.

## Related

- [Core](./core.md)
- [Accessibility](../accessibility.md)
- [ADR 0005](../adr/0005-router.md)
