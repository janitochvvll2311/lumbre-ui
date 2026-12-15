import { html, nothing, render, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import './styles.css';
import '../playground/sections.css';
import { components, type ApiRow, type ComponentDoc } from './generated/manifest.js';
import { groups, pages, type DocPage } from './generated/docs.js';
import { renderMarkdown } from './markdown.js';
import { hydrateCodeBlocks } from './code-blocks.js';
import { componentSlugOf, injectComponentSlots, mountComponentPage } from './component-pages.js';

const REPOSITORY = 'https://github.com/lumbre-ui/lumbre-ui';
const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Missing #app root');
const app: HTMLElement = root;

const pageBySlug = new Map(pages.map((page) => [page.slug, page]));
const groupById = new Map(groups.map((group) => [group.id, group]));
const componentByTag = new Map(components.map((component) => [component.tagName, component]));
const tagToSlug = new Map<string, string>();

for (const component of components) {
  const slug = `components/${component.tagName.replace(/^lm-/, '')}`;
  if (pageBySlug.has(slug)) tagToSlug.set(component.tagName, slug);
}

interface Route {
  slug: string;
  anchor?: string;
}

function readRoute(): Route {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return { slug: 'home' };

  if (!raw.startsWith('/')) {
    const slug = tagToSlug.get(raw);
    return slug ? { slug } : { slug: 'home' };
  }

  const [path = '', anchor] = raw.slice(1).split('#');
  if (path.startsWith('reference/')) {
    return { slug: 'reference', anchor: path.slice('reference/'.length) };
  }

  return { slug: path || 'home', anchor };
}

function titleOf(route: Route): string {
  if (route.slug === 'home') return 'Lumbre UI';
  if (route.slug.startsWith('reference')) return 'API reference';
  return pageBySlug.get(route.slug)?.title ?? groupById.get(route.slug)?.title ?? 'Not found';
}

function cell(value: string | undefined): string | typeof nothing {
  return value ? value : nothing;
}

function table(title: string, rows: ApiRow[]): TemplateResult | typeof nothing {
  if (rows.length === 0) return nothing;

  return html`
    <section class="api">
      <h3>${title}</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Default</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(
              (row) => html`
                <tr>
                  <td><code>${row.name || '(default)'}</code></td>
                  <td>${cell(row.type) ?? nothing}</td>
                  <td>${cell(row.default) ?? nothing}</td>
                  <td>${cell(row.description) ?? nothing}</td>
                </tr>
              `,
            )}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function componentSection(component: ComponentDoc): TemplateResult {
  const slug = tagToSlug.get(component.tagName);

  return html`
    <article class="component" id=${component.tagName}>
      <header>
        <p class="eyebrow">${component.name}</p>
        <h2><code>&lt;${component.tagName}&gt;</code></h2>
        <p class="summary">${component.summary}</p>
      </header>

      ${
        slug
          ? html`<p class="component-link">
              <a href="#/${slug}">Read the usage guide</a>
            </p>`
          : nothing
      }

      <p class="description">${component.description}</p>

      ${table('Attributes', component.attributes)} ${table('Properties', component.properties)}
      ${table('Events', component.events)} ${table('Slots', component.slots)}
      ${table('Parts', component.parts)} ${table('CSS custom properties', component.cssProperties)}
    </article>
  `;
}

function referencePage(): TemplateResult {
  return html`
    <article class="doc">
      <p class="eyebrow">Reference</p>
      <h1>API reference</h1>
      <p class="lead">
        Every public custom element, generated from the Custom Elements Manifest. Usage guides live
        in the <a href="#/components/button">component documentation</a>.
      </p>

      <ul class="reference-index">
        ${components.map(
          (component) => html`
            <li>
              <a href="#/reference/${component.tagName}"
                ><code>&lt;${component.tagName}&gt;</code></a
              >
            </li>
          `,
        )}
      </ul>
    </article>

    ${components.map(componentSection)}
  `;
}

function editLink(page: DocPage): TemplateResult {
  return html`
    <footer class="page-footer">
      <a href="${REPOSITORY}/blob/main/${page.source}" target="_blank" rel="noreferrer noopener">
        Edit this page on GitHub
      </a>
    </footer>
  `;
}

function docPage(page: DocPage): TemplateResult {
  const tag = [...tagToSlug.entries()].find(([, slug]) => slug === page.slug)?.[0];
  const component = tag ? componentByTag.get(tag) : undefined;
  const slug = componentSlugOf(page.slug);
  const rendered = renderMarkdown(page);
  const markdown = slug ? injectComponentSlots(rendered) : rendered;

  return html`
    <article class="doc">
      <div class="markdown">${unsafeHTML(markdown)}</div>
      ${
        component
          ? html`
              <p class="component-link">
                <a href="#/reference/${component.tagName}">Generated API reference</a>
              </p>
            `
          : nothing
      }
      ${editLink(page)}
    </article>
  `;
}

function homePage(): TemplateResult {
  return html`
    <article class="doc home">
      <p class="eyebrow">Lumbre UI</p>
      <h1>Web components for the open web</h1>
      <p class="lead">
        A Lit-based component library with native form controls, adaptive overlays, design tokens,
        SSR and React/Vue wrappers. Components are published as <code>&lt;lm-*&gt;</code> custom
        elements under <code>@lumbre-ui/*</code>.
      </p>

      <div class="actions">
        <a class="button primary" href="#/guides">Read the guides</a>
        <a class="button" href="#/components/button">Browse components</a>
        <a class="button" href="#/reference">API reference</a>
      </div>

      <h2>Install</h2>
      <pre><code class="language-bash">bun add @lumbre-ui/components @lumbre-ui/core @lumbre-ui/tokens</code></pre>

      <p>Import the tokens once and then only the components you use:</p>

      <pre><code class="language-lit">import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import '@lumbre-ui/components/button';

import { html } from 'lit';

html\`&lt;lm-button variant="outline"&gt;Save&lt;/lm-button&gt;\`;</code></pre>

      <h2>Where to go next</h2>
      <div class="cards">
        <a class="card" href="#/guides/api-guidelines">
          <strong>API guidelines</strong>
          <span>Public surface, naming, events and composition rules.</span>
        </a>
        <a class="card" href="#/guides/accessibility">
          <strong>Accessibility</strong>
          <span>WCAG 2.2 AA, focus management, keyboard and axe coverage.</span>
        </a>
        <a class="card" href="#/guides/theming">
          <strong>Theming</strong>
          <span>Token layers, light and dark mode, brand overrides.</span>
        </a>
        <a class="card" href="#/guides/ssr">
          <strong>SSR</strong>
          <span>Deterministic server rendering and hydration.</span>
        </a>
        <a class="card" href="#/components/button">
          <strong>Components</strong>
          <span>Usage, API tables and accessibility per element.</span>
        </a>
        <a class="card" href="#/recipes/table-cards">
          <strong>Recipes</strong>
          <span>Responsive compositions built from documented components.</span>
        </a>
      </div>
    </article>
  `;
}

function groupPage(group: (typeof groups)[number]): TemplateResult {
  return html`
    <article class="doc">
      <p class="eyebrow">Documentation</p>
      <h1>${group.title}</h1>
      <ul class="reference-index">
        ${group.pages.map(
          (page) => html`
            <li>
              <a href="#/${page.slug}">${page.title}</a>
            </li>
          `,
        )}
      </ul>
    </article>
  `;
}

function notFound(route: Route): TemplateResult {
  return html`
    <article class="doc">
      <p class="eyebrow">404</p>
      <h1>Page not found</h1>
      <p class="lead">There is no documentation page for <code>${route.slug}</code>.</p>
      <p><a href="#/">Go to the documentation home</a></p>
    </article>
  `;
}

function navigation(route: Route): TemplateResult {
  const active = route.slug.startsWith('reference') ? 'reference' : route.slug;

  return html`
    <input
      class="nav-filter"
      type="search"
      placeholder="Filter navigation"
      aria-label="Filter navigation"
    />
    <nav aria-label="Documentation">
      ${groups.map(
        (group) => html`
          <section class="nav-group">
            <h2><a href="#/${group.id}">${group.title}</a></h2>
            <ul>
              ${group.pages.map(
                (page) => html`
                  <li>
                    <a
                      href="#/${page.slug}"
                      class=${active === page.slug ? 'current' : ''}
                      aria-current=${active === page.slug ? 'page' : nothing}
                      >${page.title}</a
                    >
                  </li>
                `,
              )}
            </ul>
          </section>
        `,
      )}
      <section class="nav-group">
        <h2>Reference</h2>
        <ul>
          <li>
            <a
              href="#/reference"
              class=${active === 'reference' ? 'current' : ''}
              aria-current=${active === 'reference' ? 'page' : nothing}
              >API reference</a
            >
          </li>
        </ul>
      </section>
    </nav>
  `;
}

function contentFor(route: Route): TemplateResult {
  if (route.slug === 'home') return homePage();
  if (route.slug === 'reference' || route.slug.startsWith('reference/')) return referencePage();

  const page = pageBySlug.get(route.slug);
  if (page) return docPage(page);

  const group = groupById.get(route.slug);
  if (group) return groupPage(group);

  return notFound(route);
}

function filterNavigation(input: HTMLInputElement): void {
  const query = input.value.trim().toLowerCase();

  for (const group of app.querySelectorAll<HTMLElement>('.nav-group')) {
    let visible = 0;

    for (const item of group.querySelectorAll<HTMLElement>('li')) {
      const matches = !query || (item.textContent ?? '').toLowerCase().includes(query);
      item.hidden = !matches;
      if (matches) visible += 1;
    }

    group.hidden = visible === 0;
  }
}

let pageToken = 0;

function renderApp(): void {
  const route = readRoute();
  const token = ++pageToken;

  document.title =
    route.slug === 'home' ? 'Docs — Lumbre UI' : `${titleOf(route)} — Lumbre UI Docs`;

  render(
    html`
      <a class="skip-link" href="#main">Skip to content</a>

      <div class="layout">
        <aside class="sidebar">
          <button class="nav-toggle" type="button" aria-expanded="false">Menu</button>
          ${navigation(route)}
        </aside>

        <main class="content" id="main">${contentFor(route)}</main>
      </div>
    `,
    app,
  );

  const main = app.querySelector('main');
  if (main) hydrateCodeBlocks(main, { page: route.slug });

  const page = pageBySlug.get(route.slug);
  const componentSlug = page ? componentSlugOf(page.slug) : undefined;
  const mounted =
    main && page && componentSlug
      ? mountComponentPage(main, componentSlug, () => token === pageToken).catch((error) => {
          if (token !== pageToken) return;
          console.error(`[docs] Failed to mount "${page.slug}".`, error);
          const previewSlot = main.querySelector<HTMLElement>('[data-component-preview]');
          if (previewSlot) {
            previewSlot.innerHTML =
              '<p class="muted">This example could not be loaded. Check the console and reload.</p>';
          }
        })
      : Promise.resolve();

  if (route.anchor) {
    void mounted.then(() => {
      if (token !== pageToken) return;
      requestAnimationFrame(() => {
        document.getElementById(route.anchor ?? '')?.scrollIntoView();
      });
    });
  } else {
    window.scrollTo({ top: 0 });
  }
}

app.addEventListener('input', (event) => {
  const input = event.target;
  if (input instanceof HTMLInputElement && input.matches('.nav-filter')) filterNavigation(input);
});

app.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element) || !target.closest('.nav-toggle')) return;

  const toggle = target.closest<HTMLButtonElement>('.nav-toggle');
  const open = document.body.classList.toggle('nav-open');
  toggle?.setAttribute('aria-expanded', String(open));
});

window.addEventListener('hashchange', () => {
  document.body.classList.remove('nav-open');
  renderApp();
});

renderApp();
