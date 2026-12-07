import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { expectAxeClean } from '@test-utils/axe';
import { html, LitElement } from 'lit';
import { RouterController } from './router.js';

class RouterTestHost extends LitElement {
  readonly router = new RouterController(this, {
    linkSelector: 'a[data-router-link]',
    focusTarget: () => this.renderRoot.querySelector('h1'),
    routes: [
      {
        path: '/',
        title: 'Home',
        render: () =>
          html`<h1>Home</h1>
            <p>Home body</p>`,
      },
      {
        path: '/projects/:id',
        title: ({ id }) => `Project ${id}`,
        render: ({ id }) =>
          html`<h1>Project ${id}</h1>
            <p>Project body</p>`,
      },
    ],
    fallback: { render: () => html`<h1>Not found</h1>` },
  });

  render() {
    return html`
      <nav>
        <a href="/" data-router-link>Home</a>
        <a href="/projects/42" data-router-link>Project 42</a>
      </nav>
      ${this.router.outlet()}
    `;
  }
}

if (!customElements.get('router-test-host')) {
  customElements.define('router-test-host', RouterTestHost);
}

async function createHost(): Promise<RouterTestHost> {
  const main = document.createElement('main');
  const host = document.createElement('router-test-host') as RouterTestHost;
  main.append(host);
  document.body.append(main);
  await host.router.ready;
  await host.updateComplete;
  return host;
}

async function settle(host: RouterTestHost): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await host.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  window.history.replaceState({}, '', '/');
  document.title = '';
});

describe('RouterController in the browser', () => {
  it('intercepts internal links and renders the route', async () => {
    window.history.replaceState({}, '', '/');
    const host = await createHost();
    const link = host.shadowRoot?.querySelector<HTMLAnchorElement>('[href="/projects/42"]');
    if (!link) throw new Error('Missing router link');
    await userEvent.click(link);
    await settle(host);

    expect(host.router.path).toBe('/projects/42');
    expect(host.router.params).toEqual({ id: '42' });
    expect(host.shadowRoot?.querySelector('h1')?.textContent).toBe('Project 42');
    expect(window.location.pathname).toBe('/projects/42');
    expect(document.title).toBe('Project 42');
    expect(host.shadowRoot?.activeElement).toBe(host.shadowRoot?.querySelector('h1'));
  });

  it('responds to popstate', async () => {
    window.history.replaceState({}, '', '/projects/42');
    const host = await createHost();
    expect(host.router.outlet()).not.toBeNull();

    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await settle(host);

    expect(host.router.path).toBe('/');
    expect(host.shadowRoot?.querySelector('h1')?.textContent).toBe('Home');
  });

  it('has no axe violations', async () => {
    window.history.replaceState({}, '', '/');
    const host = await createHost();
    await host.updateComplete;
    await expectAxeClean();
  });
});
