import { html, nothing, render, type TemplateResult } from 'lit';
import './styles.css';
import { components, type ApiRow } from './generated/manifest.js';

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

function componentPage(component: (typeof components)[number]): TemplateResult {
  return html`
    <article class="component" id=${component.tagName}>
      <header>
        <p class="eyebrow">${component.name}</p>
        <h2><code>&lt;${component.tagName}&gt;</code></h2>
        <p class="summary">${component.summary}</p>
      </header>

      <p class="description">${component.description}</p>

      ${table('Attributes', component.attributes)} ${table('Properties', component.properties)}
      ${table('Events', component.events)} ${table('Slots', component.slots)}
      ${table('Parts', component.parts)} ${table('CSS custom properties', component.cssProperties)}
    </article>
  `;
}

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Missing #app root');

render(
  html`
    <header class="site-header">
      <div>
        <p class="eyebrow">Lumbre UI</p>
        <h1>Component reference</h1>
      </div>
      <p class="meta">
        ${components.length} components · generated from the Custom Elements Manifest
      </p>
    </header>

    <div class="layout">
      <nav class="sidebar" aria-label="Components">
        <ul>
          ${components.map(
            (component) => html`
              <li>
                <a href="#${component.tagName}"><code>&lt;${component.tagName}&gt;</code></a>
              </li>
            `,
          )}
        </ul>
      </nav>

      <main class="content">
        ${
          components.length === 0
            ? html`<p class="empty">No components found in the manifest.</p>`
            : components.map(componentPage)
        }
      </main>
    </div>
  `,
  app,
);
