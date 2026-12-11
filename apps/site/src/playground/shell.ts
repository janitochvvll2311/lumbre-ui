import {
  PLAYGROUND_GROUPS,
  PLAYGROUND_PAGES,
  findPlaygroundPage,
  type PlaygroundGroup,
  type PlaygroundPage,
} from './registry.js';

const DEFAULT_PAGE = PLAYGROUND_PAGES[0]!;

function pageHash(page: PlaygroundPage): string {
  return `#/${page.id}`;
}

function pageFromHash(): string {
  return window.location.hash.replace(/^#\/?/, '').trim();
}

function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function groupOf(page: PlaygroundPage): PlaygroundGroup | undefined {
  return PLAYGROUND_GROUPS.find((group) => group.pages.includes(page));
}

/** Shell markup around the current demo sections. */
export function renderShell(content: string): string {
  return `
    <div class="playground" data-sidebar="closed">
      <button
        class="playground-overlay"
        type="button"
        aria-label="Close navigation"
        data-sidebar-overlay
      ></button>
      <aside class="playground-sidebar" id="playground-sidebar">
        <div class="playground-brand">
          <span class="playground-brand-mark" aria-hidden="true">L</span>
          <span class="playground-brand-text">
            <strong>Lumbre UI</strong>
            <span>Playground</span>
          </span>
        </div>
        <label class="playground-search">
          <span class="visually-hidden">Search components</span>
          <input
            id="playground-search"
            type="search"
            placeholder="Search components…"
            autocomplete="off"
            spellcheck="false"
          />
        </label>
        <nav id="playground-nav" class="playground-nav" aria-label="Components"></nav>
        <p class="playground-hint"><kbd>/</kbd> to search</p>
      </aside>
      <div class="playground-main">
        <header class="toolbar">
          <button
            id="sidebar-toggle"
            class="sidebar-toggle"
            type="button"
            aria-label="Open navigation"
            aria-controls="playground-sidebar"
            aria-expanded="false"
          >
            Components
          </button>
          <span class="toolbar-title">Lumbre UI · Playground</span>
          <div class="toolbar-controls">
            <label>
              Theme
              <select id="theme">
                <option value="auto">Auto</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <label>
              Viewport
              <select id="viewport">
                <option value="auto">Auto</option>
                <option value="desktop">Desktop</option>
                <option value="tablet">Tablet</option>
                <option value="mobile">Mobile</option>
              </select>
            </label>
          </div>
        </header>
        <main id="demo-content" class="page" tabindex="-1">
          <div class="page-header">
            <p id="page-group" class="page-eyebrow"></p>
            <h1 id="page-title" class="page-title"></h1>
            <p id="page-description" class="page-description"></p>
          </div>
          ${content}
          <p id="playground-empty" class="playground-no-results" hidden>
            No components match that search.
          </p>
        </main>
      </div>
    </div>
  `;
}

/** Wires navigation, routing, search and the responsive sidebar. */
export function initShell(root: HTMLElement): void {
  const playground = root.querySelector<HTMLElement>('.playground');
  const nav = root.querySelector<HTMLElement>('#playground-nav');
  const search = root.querySelector<HTMLInputElement>('#playground-search');
  const sidebarToggle = root.querySelector<HTMLButtonElement>('#sidebar-toggle');
  const sidebarOverlay = root.querySelector<HTMLButtonElement>('[data-sidebar-overlay]');
  const pageGroup = root.querySelector<HTMLElement>('#page-group');
  const pageTitle = root.querySelector<HTMLElement>('#page-title');
  const pageDescription = root.querySelector<HTMLElement>('#page-description');
  const empty = root.querySelector<HTMLElement>('#playground-empty');
  const content = root.querySelector<HTMLElement>('#demo-content');
  if (!playground || !nav || !content) return;

  const sections = [...content.querySelectorAll<HTMLElement>('.section[data-page]')].map(
    (section) => ({
      element: section,
      pages: new Set((section.dataset.page ?? '').split(/\s+/).filter(Boolean)),
    }),
  );

  const sectionPages = new Set(sections.flatMap((section) => [...section.pages]));
  for (const page of PLAYGROUND_PAGES) {
    if (!sectionPages.has(page.id)) {
      console.warn(`[playground] Missing demo section for "${page.id}".`);
    }
  }
  const knownPages = new Set(PLAYGROUND_PAGES.map((page) => page.id));
  for (const pageId of sectionPages) {
    if (!knownPages.has(pageId))
      console.warn(`[playground] Unregistered demo section "${pageId}".`);
  }

  const links = new Map<string, HTMLAnchorElement>();
  const groupElements = new Map<string, HTMLElement>();

  for (const group of PLAYGROUND_GROUPS) {
    const groupElement = document.createElement('section');
    groupElement.className = 'playground-nav-group';
    groupElement.dataset.group = group.id;

    const heading = document.createElement('h2');
    heading.textContent = group.title;
    groupElement.append(heading);

    const list = document.createElement('ul');
    for (const page of group.pages) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = pageHash(page);
      link.dataset.page = page.id;
      link.textContent = page.title;
      link.dataset.search = normalizeSearch(
        `${page.title} ${page.id} ${group.title} ${page.tags?.join(' ') ?? ''}`,
      );
      item.append(link);
      list.append(item);
      links.set(page.id, link);
    }

    groupElement.append(list);
    nav.append(groupElement);
    groupElements.set(group.id, groupElement);
  }

  const closeSidebar = (): void => {
    playground.dataset.sidebar = 'closed';
    sidebarToggle?.setAttribute('aria-expanded', 'false');
  };

  const openSidebar = (): void => {
    playground.dataset.sidebar = 'open';
    sidebarToggle?.setAttribute('aria-expanded', 'true');
  };

  const applyPage = (id: string, scroll = true): void => {
    const page = findPlaygroundPage(id) ?? DEFAULT_PAGE;
    const group = groupOf(page);

    for (const section of sections) {
      section.element.hidden = !section.pages.has(page.id);
    }

    for (const [pageId, link] of links) {
      if (pageId === page.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }

    if (pageGroup) pageGroup.textContent = group?.title ?? '';
    if (pageTitle) pageTitle.textContent = page.title;
    if (pageDescription) pageDescription.textContent = page.description;
    document.title = `${page.title} · Lumbre UI Playground`;

    closeSidebar();
    if (scroll) window.scrollTo({ top: 0 });
  };

  const navigate = (id: string, replace = false): void => {
    const page = findPlaygroundPage(id) ?? DEFAULT_PAGE;
    const hash = pageHash(page);
    if (window.location.hash !== hash) {
      if (replace) window.history.replaceState(null, '', hash);
      else window.location.hash = hash;
    }
    applyPage(page.id);
  };

  window.addEventListener('hashchange', () => {
    const id = pageFromHash();
    if (!findPlaygroundPage(id)) {
      navigate(DEFAULT_PAGE.id, true);
      return;
    }
    applyPage(id);
  });

  nav.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[data-page]');
    if (link) closeSidebar();
  });

  const filter = (): void => {
    const query = normalizeSearch(search?.value ?? '').trim();
    let visible = 0;

    for (const group of PLAYGROUND_GROUPS) {
      let groupVisible = 0;
      for (const page of group.pages) {
        const link = links.get(page.id);
        const item = link?.parentElement;
        const match = !query || Boolean(link?.dataset.search?.includes(query));
        if (item) item.hidden = !match;
        if (match) groupVisible += 1;
      }
      const groupElement = groupElements.get(group.id);
      if (groupElement) groupElement.hidden = groupVisible === 0;
      visible += groupVisible;
    }

    if (empty) empty.hidden = visible > 0;
  };

  search?.addEventListener('input', filter);
  search?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (search.value) {
      search.value = '';
      filter();
    } else {
      search.blur();
    }
  });

  sidebarToggle?.addEventListener('click', () => {
    if (playground.dataset.sidebar === 'open') closeSidebar();
    else openSidebar();
  });
  sidebarOverlay?.addEventListener('click', closeSidebar);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && playground.dataset.sidebar === 'open') {
      closeSidebar();
      sidebarToggle?.focus();
      return;
    }
    if (
      event.key !== '/' ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.defaultPrevented
    ) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    search?.focus();
    search?.select();
  });

  const initial = pageFromHash();
  if (!findPlaygroundPage(initial)) navigate(DEFAULT_PAGE.id, true);
  else applyPage(initial);

  playground.dataset.ready = 'true';
}
