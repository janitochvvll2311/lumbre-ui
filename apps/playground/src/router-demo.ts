import { css, html, LitElement, nothing } from 'lit';
import { RouterController } from '@lumbre-ui/router';

class RouterDemo extends LitElement {
  private readonly router = new RouterController(this, {
    linkSelector: 'a[data-router-link]',
    focusTarget: () => this.renderRoot.querySelector('h1'),
    routes: [
      {
        path: '/',
        title: 'Lumbre router',
        render: () => html`
          <h1>Home</h1>
          <p>History mode with URLPattern and conditional polyfill.</p>
        `,
      },
      {
        path: '/projects',
        title: 'Projects',
        render: () => html`
          <h1>Projects</h1>
          <p>Choose a project to see URL parameters.</p>
        `,
      },
      {
        path: '/projects/:id',
        title: ({ id }) => `Project ${id}`,
        render: ({ id }) => html`
          <h1>Project ${id}</h1>
          <p>The route matched <code>/projects/:id</code> with id ${id}.</p>
        `,
      },
    ],
    fallback: {
      title: 'Not found',
      render: () =>
        html`<h1>Not found</h1>
          <p>No route matched this URL.</p>`,
    },
  });

  static styles = css`
    .router-nav {
      display: flex;
      flex-wrap: wrap;
      gap: var(--lm-space-3);
      margin-block-end: var(--lm-space-3);
    }

    .router-nav a {
      color: var(--lm-color-accent-text);
    }

    .router-view {
      padding: var(--lm-space-4);
      border: 1px solid var(--lm-color-border);
      border-radius: var(--lm-radius-md);
      background: var(--lm-color-surface);
    }

    h1 {
      margin-block-start: 0;
      font-size: var(--lm-text-lg-size);
    }

    code {
      font-family: var(--lm-font-mono);
    }

    .muted {
      color: var(--lm-color-text-muted);
      font-size: var(--lm-text-sm-size);
    }
  `;

  render() {
    const { router } = this;
    return html`
      <nav class="router-nav">
        <a href="/" data-router-link>Home</a>
        <a href="/projects" data-router-link>Projects</a>
        <a href="/projects/42" data-router-link>Project 42</a>
        <a href="/missing" data-router-link>Missing</a>
      </nav>
      <p class="muted">
        Path: <code>${router.path}</code>
        ${router.loading ? html` · loading…` : nothing}
      </p>
      <section class="router-view">${router.outlet()}</section>
    `;
  }
}

customElements.define('router-demo', RouterDemo);
