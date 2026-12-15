import { resolveViewport, type ViewportMode } from '@lumbre-ui/core';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './styles.css';
import './sections.css';
import { initShell, renderShell } from './shell.js';
import { loadSection } from './loaders.js';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app');

app.innerHTML = renderShell();

const theme = app.querySelector<HTMLSelectElement>('#theme');
const viewport = app.querySelector<HTMLSelectElement>('#viewport');
const pageBody = app.querySelector<HTMLElement>('#page-body');
const THEME_KEY = 'lm-playground-theme';
const VIEWPORT_KEY = 'lm-playground-viewport';

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in private browsing; the demo still works.
  }
}

function applyTheme(value: string): void {
  if (value === 'auto') delete document.documentElement.dataset.lmTheme;
  else document.documentElement.dataset.lmTheme = value;
  writeStorage(THEME_KEY, value);
}

const storedTheme = readStorage(THEME_KEY);
const initialTheme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : 'auto';
if (theme) theme.value = initialTheme;
applyTheme(initialTheme);

theme?.addEventListener('change', () => applyTheme(theme.value));

function applyViewport(mode: ViewportMode): void {
  const root = document.documentElement;
  root.dataset.viewportMode = mode;
  root.dataset.viewport = mode === 'auto' ? resolveViewport('auto', window.innerWidth) : mode;
}

const storedViewport = readStorage(VIEWPORT_KEY);
let viewportMode: ViewportMode =
  storedViewport === 'desktop' || storedViewport === 'tablet' || storedViewport === 'mobile'
    ? storedViewport
    : 'auto';
if (viewport) viewport.value = viewportMode;

viewport?.addEventListener('change', () => {
  viewportMode = viewport.value as ViewportMode;
  writeStorage(VIEWPORT_KEY, viewportMode);
  applyViewport(viewportMode);
});

window.addEventListener(
  'resize',
  () => {
    if (viewportMode === 'auto') applyViewport('auto');
  },
  { passive: true },
);

applyViewport(viewportMode);

let loadToken = 0;

/** Loads only the active page module, so each section ships its own imports. */
async function mountPage(id: string): Promise<void> {
  if (!pageBody) return;
  const token = ++loadToken;
  pageBody.setAttribute('aria-busy', 'true');
  try {
    const module = await loadSection(id);
    if (token !== loadToken) return;
    pageBody.innerHTML = module.render();
    module.setup?.();
  } catch (error) {
    if (token !== loadToken) return;
    pageBody.innerHTML =
      '<p class="muted">This section could not be loaded. Check the console and reload.</p>';
    console.error(`[playground] Failed to load "${id}".`, error);
  } finally {
    if (token === loadToken) pageBody.removeAttribute('aria-busy');
  }
}

initShell(app, (page) => {
  void mountPage(page.id);
});
