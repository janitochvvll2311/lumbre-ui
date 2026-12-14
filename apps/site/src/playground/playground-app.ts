import { resolveViewport, type ViewportMode } from '@lumbre-ui/core';
import '@lumbre-ui/tokens/tokens.css';
import '@lumbre-ui/tokens/base.css';
import './styles.css';
import { initShell, renderShell } from './shell.js';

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

interface SectionModule {
  render(): string;
  setup?(): void;
}

const loaders: Record<string, () => Promise<SectionModule>> = {
  accordion: () => import('./sections/accordion.js'),
  alert: () => import('./sections/alert.js'),
  badge: () => import('./sections/badge.js'),
  breadcrumb: () => import('./sections/breadcrumb.js'),
  button: () => import('./sections/button.js'),
  card: () => import('./sections/card.js'),
  chart: () => import('./sections/chart.js'),
  checkbox: () => import('./sections/checkbox.js'),
  code: () => import('./sections/code.js'),
  console: () => import('./sections/console.js'),
  'context-menu': () => import('./sections/context-menu.js'),
  dialog: () => import('./sections/dialog.js'),
  divider: () => import('./sections/divider.js'),
  drawer: () => import('./sections/drawer.js'),
  dropzone: () => import('./sections/dropzone.js'),
  editors: () => import('./sections/editors.js'),
  'empty-state': () => import('./sections/empty-state.js'),
  'field-form': () => import('./sections/field-form.js'),
  'file-icon': () => import('./sections/file-icon.js'),
  'file-picker': () => import('./sections/file-picker.js'),
  'file-preview': () => import('./sections/file-preview.js'),
  flag: () => import('./sections/flag.js'),
  'floating-window': () => import('./sections/floating-window.js'),
  'format-bytes': () => import('./sections/format-bytes.js'),
  'format-date': () => import('./sections/format-date.js'),
  'format-number': () => import('./sections/format-number.js'),
  'format-phone': () => import('./sections/format-phone.js'),
  'format-relative': () => import('./sections/format-relative.js'),
  icon: () => import('./sections/icon.js'),
  'image-editor': () => import('./sections/image-editor.js'),
  'image-preview': () => import('./sections/image-preview.js'),
  'bitmap-editor': () => import('./sections/bitmap-editor.js'),
  input: () => import('./sections/input.js'),
  keyboard: () => import('./sections/keyboard.js'),
  'layout-primitives': () => import('./sections/layout-primitives.js'),
  list: () => import('./sections/list.js'),
  map: () => import('./sections/map.js'),
  markdown: () => import('./sections/markdown.js'),
  'media-player': () => import('./sections/media-player.js'),
  menu: () => import('./sections/menu.js'),
  'page-grid': () => import('./sections/page-grid.js'),
  pagination: () => import('./sections/pagination.js'),
  panels: () => import('./sections/panels.js'),
  'phone-input': () => import('./sections/phone-input.js'),
  pickers: () => import('./sections/pickers.js'),
  popover: () => import('./sections/popover.js'),
  primitives: () => import('./sections/primitives.js'),
  progress: () => import('./sections/progress.js'),
  prompt: () => import('./sections/prompt.js'),
  'radio-group': () => import('./sections/radio-group.js'),
  'reorderable-list': () => import('./sections/reorderable-list.js'),
  router: () => import('./sections/router.js'),
  scrollbar: () => import('./sections/scrollbar.js'),
  select: () => import('./sections/select.js'),
  skeleton: () => import('./sections/skeleton.js'),
  slider: () => import('./sections/slider.js'),
  sparkline: () => import('./sections/sparkline.js'),
  spinner: () => import('./sections/spinner.js'),
  switch: () => import('./sections/switch.js'),
  table: () => import('./sections/table.js'),
  tabs: () => import('./sections/tabs.js'),
  terminal: () => import('./sections/terminal.js'),
  'svg-editor': () => import('./sections/svg-editor.js'),
  'vector-editor': () => import('./sections/vector-editor.js'),
  textarea: () => import('./sections/textarea.js'),
  toast: () => import('./sections/toast.js'),
  tooltip: () => import('./sections/tooltip.js'),
  tree: () => import('./sections/tree.js'),
};

let loadToken = 0;

/** Loads only the active page module, so each section ships its own imports. */
async function mountPage(id: string): Promise<void> {
  const loader = loaders[id];
  if (!loader || !pageBody) return;
  const token = ++loadToken;
  pageBody.setAttribute('aria-busy', 'true');
  try {
    const module = await loader();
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
