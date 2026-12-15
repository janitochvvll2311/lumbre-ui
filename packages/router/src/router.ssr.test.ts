// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { stripHtmlComments } from '@test-utils/ssr';
import { html, LitElement } from 'lit';
import { render } from '@lit-labs/ssr';
import { collectResultSync } from '@lit-labs/ssr/lib/render-result.js';
import { URLPattern as PolyfillURLPattern } from 'urlpattern-polyfill/urlpattern';
import { RouterController } from './router.js';

function createHost() {
  return {
    addController: () => undefined,
    removeController: () => undefined,
    requestUpdate: () => undefined,
    updateComplete: Promise.resolve(true),
  } as unknown as HTMLElement & {
    addController: () => void;
    removeController: () => void;
    requestUpdate: () => void;
    updateComplete: Promise<boolean>;
  };
}

describe('RouterController on the server', () => {
  it('imports without browser globals and matches initialPath', async () => {
    const router = new RouterController(createHost(), {
      initialPath: '/projects/42',
      routes: [
        {
          path: '/projects/:id',
          render: (params) => `Project ${params.id}`,
        },
      ],
    });

    await router.ready;

    expect(router.path).toBe('/projects/42');
    expect(router.params).toEqual({ id: '42' });
    expect(router.outlet()).toBe('Project 42');
  });

  it('resolves the initial route synchronously with an injected URLPattern', () => {
    const router = new RouterController(createHost(), {
      urlPattern: PolyfillURLPattern,
      initialPath: '/projects/42',
      routes: [
        {
          path: '/projects/:id',
          render: (params) => `Project ${params.id}`,
        },
      ],
    });

    expect(router.path).toBe('/projects/42');
    expect(router.params).toEqual({ id: '42' });
    expect(router.outlet()).toBe('Project 42');
  });

  it('follows redirects synchronously', () => {
    const router = new RouterController(createHost(), {
      urlPattern: PolyfillURLPattern,
      initialPath: '/old',
      routes: [
        { path: '/old', redirect: '/new' },
        { path: '/new', render: () => 'New' },
      ],
    });

    expect(router.path).toBe('/new');
    expect(router.outlet()).toBe('New');
  });

  it('resolves nested layouts synchronously', () => {
    const router = new RouterController(createHost(), {
      urlPattern: PolyfillURLPattern,
      initialPath: '/projects/42',
      routes: [
        {
          path: '/projects',
          render: (_params, context) => `shell[${context.outlet()}]`,
          children: [{ path: ':id', render: ({ id }) => `project ${id}` }],
        },
      ],
    });

    expect(router.outlet()).toBe('shell[project 42]');
    expect(router.params).toEqual({ id: '42' });
  });

  it('renders the first route with Lit SSR and no ready await', () => {
    class RouterSsrHost extends LitElement {
      static properties = {
        initialPath: { type: String, attribute: 'initial-path' },
      };

      initialPath = '/';

      private readonly router = new RouterController(this, {
        urlPattern: PolyfillURLPattern,
        initialPath: () => this.initialPath,
        routes: [
          { path: '/', render: () => html`<h2>Home</h2>` },
          {
            path: '/projects/:id',
            render: ({ id }) => html`<h2>Project ${id}</h2>`,
          },
        ],
        fallback: { render: () => html`<h2>Not found</h2>` },
      });

      render() {
        return html`<p data-path>${this.router.path}</p>
          ${this.router.outlet()}`;
      }
    }

    if (!customElements.get('router-ssr-host')) {
      customElements.define('router-ssr-host', RouterSsrHost);
    }

    const output = collectResultSync(
      render(html`<router-ssr-host initial-path="/projects/42"></router-ssr-host>`),
    );
    const text = stripHtmlComments(output);

    expect(text).toContain('Project 42');
    expect(text).toContain('/projects/42');
    expect(text).not.toContain('Not found');
  });
});
