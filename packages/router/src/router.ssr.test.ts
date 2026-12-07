// @vitest-environment node

import { describe, expect, it } from 'vitest';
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
});
