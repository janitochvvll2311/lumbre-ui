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

  it('renders nested layouts with the child outlet', async () => {
    const { router } = createHost({
      routes: [
        {
          path: '/projects',
          render: (_params, context) => `shell[${context.outlet()}]`,
          children: [
            { path: '', render: () => 'list' },
            { path: ':id', render: ({ id }) => `project ${id}` },
          ],
        },
      ],
    });
    await router.ready;

    await router.goto('/projects');
    expect(router.outlet()).toBe('shell[list]');
    expect(router.chain).toHaveLength(2);

    await router.goto('/projects/42');
    expect(router.outlet()).toBe('shell[project 42]');
    expect(router.params).toEqual({ id: '42' });
    expect(router.chain.map((route) => route.path)).toEqual(['/projects', ':id']);
  });

  it('runs parent enter hooks before children and skips the branch when blocked', async () => {
    const order: string[] = [];
    const { router } = createHost({
      routes: [
        {
          path: '/admin',
          enter: () => {
            order.push('parent');
            return false;
          },
          render: (_params, context) => context.outlet(),
          children: [
            {
              path: 'users',
              enter: () => {
                order.push('child');
              },
              render: () => 'secret',
            },
          ],
        },
        { path: '/admin/users', render: () => 'public' },
      ],
    });
    await router.ready;

    await router.goto('/admin/users');

    expect(order).toEqual(['parent']);
    expect(router.outlet()).toBe('public');
  });

  it('inherits titles from the closest parent route', async () => {
    const { router } = createHost({
      routes: [
        {
          path: '/projects',
          title: 'Projects',
          render: (_params, context) => context.outlet(),
          children: [{ path: ':id', render: ({ id }) => `Project ${id}` }],
        },
      ],
    });
    await router.ready;

    await router.goto('/projects/42');
    expect(document.title).toBe('Projects');
  });

  it('records navigation and travels back and forward when history is enabled', async () => {
    const { router } = createHost({
      history: true,
      routes: [
        { path: '/', render: () => 'Home' },
        { path: '/a', render: () => 'A' },
        { path: '/b', render: () => 'B' },
      ],
    });
    await router.ready;
    expect(router.canGoBack).toBe(false);

    await router.goto('/a');
    await router.goto('/b');
    expect(router.canGoBack).toBe(true);

    await router.back();
    expect(router.path).toBe('/a');
    expect(router.outlet()).toBe('A');
    expect(window.location.pathname).toBe('/a');
    expect(router.canGoForward).toBe(true);

    await router.back();
    expect(router.path).toBe('/');
    expect(router.canGoBack).toBe(false);

    await router.forward();
    expect(router.path).toBe('/a');
    expect(router.outlet()).toBe('A');
  });

  it('keeps a single browser entry in history mode', async () => {
    const start = window.history.length;
    const { router } = createHost({
      history: true,
      routes: [
        { path: '/', render: () => 'Home' },
        { path: '/a', render: () => 'A' },
        { path: '/b', render: () => 'B' },
      ],
    });
    await router.ready;

    await router.goto('/a');
    await router.goto('/b');

    expect(window.history.length).toBe(start);
    expect(window.location.pathname).toBe('/b');
  });

  it('skips replace navigations in history mode', async () => {
    const { router } = createHost({
      history: true,
      routes: [
        { path: '/', render: () => 'Home' },
        { path: '/a', render: () => 'A' },
        { path: '/b', render: () => 'B' },
      ],
    });
    await router.ready;

    await router.goto('/a', { replace: true });
    await router.goto('/b', { replace: true });

    expect(router.path).toBe('/b');
    expect(router.canGoBack).toBe(false);
  });

  it('discards the redo stack after a replace navigation', async () => {
    const { router } = createHost({
      history: true,
      routes: [
        { path: '/', render: () => 'Home' },
        { path: '/a', render: () => 'A' },
        { path: '/b', render: () => 'B' },
        { path: '/c', render: () => 'C' },
      ],
    });
    await router.ready;

    await router.goto('/a');
    await router.goto('/b');
    await router.back();
    expect(router.canGoForward).toBe(true);

    await router.goto('/c', { replace: true });

    expect(router.path).toBe('/c');
    expect(router.canGoForward).toBe(false);
    await router.forward();
    expect(router.path).toBe('/c');
  });

  it('restores the replaced path when going forward', async () => {
    const { router } = createHost({
      history: true,
      routes: [
        { path: '/', render: () => 'Home' },
        { path: '/a', render: () => 'A' },
        { path: '/b', render: () => 'B' },
      ],
    });
    await router.ready;

    await router.goto('/a');
    await router.goto('/b', { replace: true });
    await router.back();
    expect(router.path).toBe('/');

    await router.forward();
    expect(router.path).toBe('/b');
    expect(router.outlet()).toBe('B');
  });

  it('leaves back and forward inert and pushes browser entries by default', async () => {
    const start = window.history.length;
    const { router } = createHost({
      routes: [
        { path: '/', render: () => 'Home' },
        { path: '/a', render: () => 'A' },
        { path: '/b', render: () => 'B' },
      ],
    });
    await router.ready;

    await router.goto('/a');
    await router.goto('/b');
    await router.back();

    expect(window.history.length).toBe(start + 2);
    expect(router.path).toBe('/b');
    expect(router.canGoBack).toBe(false);
    expect(router.canGoForward).toBe(false);
  });
});
