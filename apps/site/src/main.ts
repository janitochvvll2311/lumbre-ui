import { html, render, type TemplateResult } from 'lit';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './site.css';

const root = document.querySelector<HTMLElement>('#site');
if (!root) throw new Error('Missing #site root');
const site: HTMLElement = root;

type Section = 'home' | 'docs' | 'playground' | 'not-found';

const DOCS_PREFIXES = ['guides', 'components', 'recipes', 'adr', 'overview', 'reference'];

function currentPath(): string {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path || '/';
}

function sectionFor(path: string): Section {
  if (path === '/docs' || path.startsWith('/docs/')) return 'docs';
  if (path === '/playground' || path.startsWith('/playground/')) return 'playground';
  if (path === '/') return 'home';
  return 'not-found';
}

/** Maps old hash-only URLs to the new section routes. */
function legacyRedirect(path: string): boolean {
  if (path !== '/' || !window.location.hash.startsWith('#/')) return false;

  const raw = window.location.hash.slice(2);
  if (raw.startsWith('lm-')) {
    window.location.replace(`/docs#/components/${raw.slice(3)}`);
    return true;
  }

  const docs =
    raw === '' || DOCS_PREFIXES.some((prefix) => raw === prefix || raw.startsWith(`${prefix}/`));
  const destination = docs ? '/docs' : '/playground';

  window.location.replace(`${destination}${window.location.hash}`);
  return true;
}

function topbar(section: Section): TemplateResult {
  const link = (target: Section, href: string, label: string): TemplateResult => html`
    <a href=${href} aria-current=${section === target ? 'page' : undefined}>${label}</a>
  `;

  return html`
    <header class="site-topbar">
      <a class="site-brand" href="/">
        <span class="site-brand-mark" aria-hidden="true">L</span>
        <span>Lumbre UI</span>
      </a>
      <nav aria-label="Site">
        ${link('docs', '/docs', 'Docs')} ${link('playground', '/playground', 'Playground')}
      </nav>
    </header>
  `;
}

function homePage(): TemplateResult {
  return html`
    <main class="site-page home">
      <p class="site-eyebrow">Web components</p>
      <h1>One site for the library and its playground</h1>
      <p class="site-lead">
        Lumbre UI is a Lit 3 component library with design tokens, adaptive overlays, SSR and
        framework wrappers. Read the guides, inspect the generated API reference, then try every
        component with live controls.
      </p>

      <div class="site-actions">
        <a class="site-button primary" href="/docs">Open the documentation</a>
        <a class="site-button" href="/playground">Open the playground</a>
      </div>

      <div class="site-sections">
        <a class="site-card" href="/docs">
          <span class="site-card-kicker">Docs</span>
          <strong>Guides and API reference</strong>
          <span>
            Contracts, accessibility, theming, SSR, component pages, recipes and architecture
            decisions.
          </span>
        </a>
        <a class="site-card" href="/playground">
          <span class="site-card-kicker">Playground</span>
          <strong>Live component workbench</strong>
          <span>
            Variants, states, themes and viewport modes with real controls and copyable markup.
          </span>
        </a>
      </div>

      <p class="site-meta">
        Install with <code>bun add @lumbre-ui/components @lumbre-ui/core @lumbre-ui/tokens</code>
      </p>
    </main>
  `;
}

function notFound(): TemplateResult {
  return html`
    <main class="site-page">
      <p class="site-eyebrow">404</p>
      <h1>Page not found</h1>
      <p class="site-lead">
        There is no page at <code>${window.location.pathname}</code>. The site only exposes the
        documentation and the playground.
      </p>
      <div class="site-actions">
        <a class="site-button primary" href="/">Go home</a>
        <a class="site-button" href="/docs">Documentation</a>
        <a class="site-button" href="/playground">Playground</a>
      </div>
    </main>
  `;
}

function shell(section: Section): TemplateResult {
  return html`
    ${topbar(section)}
    <div id="app">
      ${section === 'home' ? homePage() : section === 'not-found' ? notFound() : ''}
    </div>
  `;
}

const RELOAD_KEY = 'lm-site-chunk-reload';

function readReloadFlag(): boolean {
  try {
    return sessionStorage.getItem(RELOAD_KEY) === '1';
  } catch {
    return false;
  }
}

function writeReloadFlag(value: boolean): void {
  try {
    if (value) sessionStorage.setItem(RELOAD_KEY, '1');
    else sessionStorage.removeItem(RELOAD_KEY);
  } catch {
    // Session storage can be unavailable; the reload guard is best-effort.
  }
}

/**
 * A chunk request fails when the document outlives the build it was loaded
 * from (the hashed chunk no longer exists after a deploy) or when the network
 * drops the request on a flaky mobile connection. Both are fixed by loading
 * the page again, so recover once before surfacing the error.
 */
function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error) || error.name !== 'TypeError') return false;
  return /dynamically imported module|importing a module script failed|error loading dynamically imported module/i.test(
    error.message,
  );
}

let reloading = false;

/**
 * Reloads the page at most once per document and once across documents. Vite
 * dispatches `vite:preloadError` after a failed import has already settled, so
 * both paths share the same guard and never start a reload loop.
 */
function recoverFromChunkError(): boolean {
  if (reloading) return true;
  if (readReloadFlag()) return false;
  reloading = true;
  writeReloadFlag(true);
  window.location.reload();
  return true;
}

async function boot(): Promise<void> {
  const path = currentPath();
  if (legacyRedirect(path)) return;

  const section = sectionFor(path);
  render(shell(section), site);

  if (section === 'docs') {
    await import('./docs/docs-app.js');
  } else if (section === 'playground') {
    await import('./playground/playground-app.js');
  }
  writeReloadFlag(false);
}

function showBootError(error: unknown): void {
  const app = document.querySelector<HTMLElement>('#app');
  if (!app) return;
  app.innerHTML = `
    <main class="site-page">
      <h1>Could not start the page</h1>
      <p class="site-lead">
        The page could not load its code. Check the connection and try again.
      </p>
      <div class="site-actions">
        <button class="site-button primary" type="button">Reload</button>
      </div>
      <pre></pre>
    </main>
  `;
  app.querySelector('button')?.addEventListener('click', () => {
    writeReloadFlag(false);
    window.location.reload();
  });
  const pre = app.querySelector('pre');
  if (pre)
    pre.textContent = error instanceof Error ? (error.stack ?? error.message) : String(error);
}

window.addEventListener('vite:preloadError', () => {
  recoverFromChunkError();
});

void boot().catch((error: unknown) => {
  if (isChunkLoadError(error) && recoverFromChunkError()) return;
  showBootError(error);
});
