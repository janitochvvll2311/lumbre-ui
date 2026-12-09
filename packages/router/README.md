# @lumbre-ui/router

A small `RouterController` for Lit apps. It matches routes with the standard
`URLPattern` API, intercepts same-origin links, handles `popstate`, async
`enter` hooks, redirects, titles, scroll and focus.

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
      <nav><a href="/projects/42">Project 42</a></nav>
      ${this.router.outlet()}
    `;
  }
}
```

See [the router guide](../../docs/router.md) for nested routes, guards,
redirects, SSR and hydration.
