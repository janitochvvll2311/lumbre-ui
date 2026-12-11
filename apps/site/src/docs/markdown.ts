import { marked } from 'marked';
import { sourceToSlug, type DocPage } from './generated/docs.js';

const REPOSITORY = 'https://github.com/janitochvvll2311/lumbre-ui';
const EXTERNAL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

function addHeadingIds(document: Document): void {
  const seen = new Map<string, number>();

  for (const heading of document.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const base = slugify(heading.textContent ?? '');
    if (!base) continue;

    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    heading.id = count === 0 ? base : `${base}-${count}`;
  }
}

function resolvePath(source: string, target: string): string {
  const segments = target.startsWith('/') ? [] : source.split('/').slice(0, -1);

  for (const segment of target.replace(/^\//, '').split('/')) {
    if (!segment || segment === '.') continue;
    if (segment === '..') segments.pop();
    else segments.push(segment);
  }

  return segments.join('/');
}

function rewriteLink(href: string, page: DocPage): string {
  if (!href || EXTERNAL.test(href)) return href;

  if (href.startsWith('#')) return `#/${page.slug}${href}`;

  const [target, anchor] = href.split('#');
  const hash = anchor ? `#${anchor}` : '';

  if (!target) return `#/${page.slug}${hash}`;

  const source = resolvePath(page.source, target);
  const slug = sourceToSlug[source];

  if (slug) return `#/${slug}${hash}`;

  return `${REPOSITORY}/blob/main/${source}${hash}`;
}

function rewriteLinks(document: Document, page: DocPage): void {
  for (const anchor of document.querySelectorAll('a[href]')) {
    const href = anchor.getAttribute('href');
    if (!href) continue;

    const resolved = rewriteLink(href, page);
    anchor.setAttribute('href', resolved);

    if (EXTERNAL.test(resolved)) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noreferrer noopener');
    }
  }
}

function wrapTables(document: Document): void {
  for (const table of document.querySelectorAll('table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrap';
    table.replaceWith(wrapper);
    wrapper.append(table);
  }
}

/** Renders a documentation page and normalizes links, ids and wide tables. */
export function renderMarkdown(page: DocPage): string {
  const html = marked.parse(page.markdown, { gfm: true, async: false });
  const document = new DOMParser().parseFromString(html, 'text/html');

  addHeadingIds(document);
  rewriteLinks(document, page);
  wrapTables(document);

  return document.body.innerHTML;
}
