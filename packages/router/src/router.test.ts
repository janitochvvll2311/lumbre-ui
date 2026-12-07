import { afterEach, describe, expect, it, vi } from 'vitest';
import { LitElement } from 'lit';
import { RouterController } from './router.js';
import { ensureURLPattern } from './urlpattern.js';

class TestRouterHost extends LitElement {
  router!: RouterController;
}

if (!customElements.get('test-router-host')) {
  customElements.define('test-router-host', TestRouterHost);
}

function createHost(options: ConstructorParameters<typeof RouterController>[1]) {
  const host = document.createElement('test-router-host') as TestRouterHost;
  host.router = new RouterController(host, options);
  document.body.append(host);
  return { host, router: host.router };
}

afterEach(() => {
  document.body.replaceChildren();
  window.history.replaceState({}, '', '/');
});

describe('RouterController', () => {
  it('loads URLPattern and matches params', async () => {
    expect(await ensureURLPattern()).toBeTruthy();
    const { router } = createHost({
      routes: [
        {
          path: '/projects/:id',
          render: (params) => `Project ${params.id}`,
        },
      ],
    });
    await router.ready;
    await router.goto('/projects/42');

    expect(router.route?.path).toBe('/projects/:id');
    expect(router.params).toEqual({ id: '42' });
    expect(router.outlet()).toBe('Project 42');
  });

  it('resolves the fallback and redirects', async () => {
    const { router } = createHost({
      routes: [
        { path: '/old', redirect: '/new' },
        { path: '/new', render: () => 'New' },
      ],
      fallback: { render: () => 'Not found' },
    });
    await router.ready;

    await router.goto('/old');
    expect(router.path).toBe('/new');
    expect(router.outlet()).toBe('New');

    await router.goto('/missing');
    expect(router.outlet()).toBe('Not found');
  });

  it('skips a route when enter returns false', async () => {
    const enter = vi.fn().mockResolvedValue(false);
    const { router } = createHost({
      routes: [
        { path: '/blocked', enter, render: () => 'Blocked' },
        { path: '/blocked', render: () => 'Allowed' },
      ],
    });
    await router.ready;
    await router.goto('/blocked');

    expect(enter).toHaveBeenCalledOnce();
    expect(router.outlet()).toBe('Allowed');
  });

  it('builds links with encoded params and base path', async () => {
    const { router } = createHost({
      basePath: '/app',
      routes: [{ path: '/projects/:id', render: () => 'Project' }],
    });
    await router.ready;

    expect(router.link('/projects/:id', { id: 'a b' })).toBe('/app/projects/a%20b');
  });

  it('updates the title and reports loading', async () => {
    const { router } = createHost({
      routes: [
        {
          path: '/report',
          title: (params) => `Report ${params['id'] ?? ''}`.trim(),
          enter: async () => undefined,
          render: () => 'Report',
        },
      ],
    });
    await router.ready;
    document.title = 'Before';
    await router.goto('/report');

    expect(document.title).toBe('Report');
    expect(router.loading).toBe(false);
  });
});
