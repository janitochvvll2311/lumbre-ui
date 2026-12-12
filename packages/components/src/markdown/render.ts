import { html, nothing, type TemplateResult } from 'lit';
import type { MarkdownBlock, MarkdownInline } from './ast.js';

function isSafeUrl(url: string, image: boolean): boolean {
  const normalized = [...url.trim()].filter((character) => character.charCodeAt(0) > 0x20).join('');
  if (!normalized) return true;

  const lower = normalized.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:')
  ) {
    return false;
  }

  if (image && lower.startsWith('file:')) return false;

  const scheme = /^[a-z][a-z0-9+.-]*:/.exec(lower)?.[0];
  if (!scheme) return true;

  if (scheme === 'http:' || scheme === 'https:') return true;
  if (!image && (scheme === 'mailto:' || scheme === 'tel:')) return true;
  return false;
}

function renderInline(node: MarkdownInline): TemplateResult | string | typeof nothing {
  switch (node.type) {
    case 'text':
      return node.value;
    case 'strong':
      return html`<strong>${node.children.map(renderInline)}</strong>`;
    case 'emph':
      return html`<em>${node.children.map(renderInline)}</em>`;
    case 'code':
      return html`<code part="inline-code">${node.value}</code>`;
    case 'link': {
      const children = node.children.map(renderInline);
      if (!isSafeUrl(node.destination, false)) return html`<span>${children}</span>`;
      return html`<a href=${node.destination} title=${node.title || nothing}>${children}</a>`;
    }
    case 'image': {
      if (!isSafeUrl(node.destination, true)) return node.alt;
      return html`<img
        src=${node.destination}
        alt=${node.alt}
        title=${node.title || nothing}
        loading="lazy"
        decoding="async"
      />`;
    }
    case 'softbreak':
      return ' ';
    case 'hardbreak':
      return html`<br />`;
    case 'html':
      return node.value;
    default:
      return nothing;
  }
}

function renderListItem(item: MarkdownBlock[], tight: boolean): TemplateResult {
  const [first, ...rest] = item;

  if (tight && first?.type === 'paragraph') {
    return html`<li>${first.children.map(renderInline)}${rest.map(renderBlock)}</li>`;
  }

  return html`<li>${item.map(renderBlock)}</li>`;
}

function renderBlock(block: MarkdownBlock): TemplateResult | typeof nothing {
  switch (block.type) {
    case 'paragraph':
      return html`<p>${block.children.map(renderInline)}</p>`;
    case 'heading': {
      const children = block.children.map(renderInline);
      switch (block.depth) {
        case 1:
          return html`<h1>${children}</h1>`;
        case 2:
          return html`<h2>${children}</h2>`;
        case 3:
          return html`<h3>${children}</h3>`;
        case 4:
          return html`<h4>${children}</h4>`;
        case 5:
          return html`<h5>${children}</h5>`;
        default:
          return html`<h6>${children}</h6>`;
      }
    }
    case 'code':
      return html`<lm-code
        part="code"
        .code=${block.value}
        language=${block.language}
        copy
      ></lm-code>`;
    case 'blockquote':
      return html`<blockquote>${block.children.map(renderBlock)}</blockquote>`;
    case 'list': {
      const items = block.items.map((item) => renderListItem(item, block.tight));
      return block.ordered
        ? html`<ol start=${block.start === 1 ? nothing : block.start}>
            ${items}
          </ol>`
        : html`<ul>
            ${items}
          </ul>`;
    }
    case 'thematicBreak':
      return html`<hr />`;
    case 'html':
    case 'unknown':
      return html`<span>${block.value}</span>`;
    default:
      return nothing;
  }
}

/** Renders the neutral AST to semantic Lit templates. */
export function renderMarkdown(blocks: readonly MarkdownBlock[]): TemplateResult {
  return html`${blocks.map(renderBlock)}`;
}
