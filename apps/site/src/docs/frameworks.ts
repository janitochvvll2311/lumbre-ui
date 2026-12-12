import { parseFragment as parseHtmlFragment } from 'parse5';
import { components } from './generated/manifest.js';

/** Framework variants shown in a documentation code group. */
export type FrameworkId = 'html' | 'lit' | 'react' | 'vue';

/** One copyable variant of a component usage example. */
export interface FrameworkVariant {
  /** Stable identifier used for tab and panel ids. */
  id: FrameworkId;
  /** Visible tab label. */
  label: string;
  /** Source shown in the `lm-code` panel. */
  code: string;
}

interface HtmlAttribute {
  name: string;
  value: string;
}

interface HtmlText {
  nodeName: '#text';
  value: string;
}

interface HtmlComment {
  nodeName: '#comment';
  data: string;
}

interface HtmlFragment {
  nodeName: string;
  childNodes: HtmlNode[];
}

interface HtmlElement {
  nodeName: string;
  tagName: string;
  attrs?: HtmlAttribute[];
  childNodes?: HtmlNode[];
  content?: HtmlFragment;
}

type HtmlNode = HtmlElement | HtmlText | HtmlComment;

const COMPONENT_NAMES = new Map(
  components.map((component) => [component.tagName, component.name.replace(/^Lm/, '')]),
);

/**
 * Kebab-case attributes that map to a camelCase element property. React and Vue
 * examples use the property name, which is the idiomatic form in both wrappers.
 * ARIA and data attributes stay verbatim.
 */
const ATTRIBUTE_PROPERTIES = new Map<string, Map<string, string>>();

for (const component of components) {
  const propertyNames = new Set(component.properties.map((property) => property.name));
  const mapping = new Map<string, string>();

  for (const attribute of component.attributes) {
    if (attribute.name.startsWith('aria-') || attribute.name.startsWith('data-')) continue;
    const property = attribute.name.replace(/-([a-z])/g, (_match, letter: string) =>
      letter.toUpperCase(),
    );
    if (property !== attribute.name && propertyNames.has(property)) {
      mapping.set(attribute.name, property);
    }
  }

  if (mapping.size > 0) ATTRIBUTE_PROPERTIES.set(component.tagName, mapping);
}

/**
 * Attributes declared as booleans in the Custom Elements Manifest. React gets
 * a bare prop for them so an empty HTML attribute does not become `''`.
 */
const BOOLEAN_ATTRIBUTES = new Set(
  components.flatMap((component) =>
    component.attributes
      .filter((attribute) => attribute.type === 'boolean')
      .map((attribute) => attribute.name),
  ),
);

/** Attributes whose manifest type includes a number. */
const NUMBER_ATTRIBUTES = new Set(
  components.flatMap((component) =>
    component.attributes
      .filter((attribute) => attribute.type?.split('|').some((part) => part.trim() === 'number'))
      .map((attribute) => attribute.name),
  ),
);

const NATIVE_BOOLEAN_ATTRIBUTES = new Set([
  'allowfullscreen',
  'async',
  'autofocus',
  'autoplay',
  'checked',
  'controls',
  'default',
  'defer',
  'disabled',
  'formnovalidate',
  'hidden',
  'inert',
  'ismap',
  'itemscope',
  'loop',
  'multiple',
  'muted',
  'nomodule',
  'novalidate',
  'open',
  'playsinline',
  'readonly',
  'required',
  'reversed',
  'selected',
]);

const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

/** HTML attributes that React expects with a camelCase name. */
const REACT_ATTRIBUTE_NAMES: Record<string, string> = {
  'accept-charset': 'acceptCharset',
  'http-equiv': 'httpEquiv',
  accesskey: 'accessKey',
  allowfullscreen: 'allowFullScreen',
  autocomplete: 'autoComplete',
  autofocus: 'autoFocus',
  autoplay: 'autoPlay',
  cellpadding: 'cellPadding',
  cellspacing: 'cellSpacing',
  class: 'className',
  colspan: 'colSpan',
  contenteditable: 'contentEditable',
  crossorigin: 'crossOrigin',
  datetime: 'dateTime',
  enctype: 'encType',
  for: 'htmlFor',
  formaction: 'formAction',
  formnovalidate: 'formNoValidate',
  frameborder: 'frameBorder',
  hreflang: 'hrefLang',
  inputmode: 'inputMode',
  maxlength: 'maxLength',
  minlength: 'minLength',
  novalidate: 'noValidate',
  playsinline: 'playsInline',
  readonly: 'readOnly',
  referrerpolicy: 'referrerPolicy',
  rowspan: 'rowSpan',
  spellcheck: 'spellCheck',
  srcdoc: 'srcDoc',
  srcset: 'srcSet',
  tabindex: 'tabIndex',
  usemap: 'useMap',
};

/** Returns true when a fence shows real component usage instead of API data. */
export function isComponentUsage(source: string): boolean {
  return /<lm-[a-z0-9-]+(?:\s|\/?>)/i.test(source);
}

/**
 * Returns true when a usage fence can be expressed as framework variants.
 * Fences with inline scripts keep a single HTML block: React and Vue need
 * different event/ref code that the generator cannot infer.
 */
export function isTabbedExample(source: string): boolean {
  return isComponentUsage(source) && !/<script(?:\s|>)/i.test(source);
}

/**
 * Creates the HTML, Lit, React and Vue variants of a markup example.
 *
 * HTML and Lit keep the authored source verbatim. React and Vue are parsed into
 * a small HTML tree, so nesting, attributes and text follow HTML normalization
 * while custom elements become their generated wrapper components.
 */
export function generateVariants(source: string): FrameworkVariant[] {
  const html = source.replace(/\n$/, '');

  return [
    { id: 'html', label: 'HTML', code: html },
    { id: 'lit', label: 'Lit', code: litVariant(html) },
    { id: 'react', label: 'React', code: reactVariant(html) },
    { id: 'vue', label: 'Vue', code: vueVariant(html) },
  ];
}

function parseFragment(source: string): HtmlFragment {
  return parseHtmlFragment(source) as unknown as HtmlFragment;
}

function isElement(node: HtmlNode): node is HtmlElement {
  return 'tagName' in node;
}

function isText(node: HtmlNode): node is HtmlText {
  return node.nodeName === '#text';
}

function isCustomElement(element: HtmlElement): boolean {
  return element.tagName.toLowerCase().startsWith('lm-');
}

function wrapperName(tagName: string): string {
  const known = COMPONENT_NAMES.get(tagName);
  if (known) return known;

  return tagName
    .replace(/^lm-/, '')
    .split('-')
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join('');
}

function allElements(fragment: HtmlFragment): HtmlElement[] {
  const result: HtmlElement[] = [];

  const visit = (node: HtmlNode): void => {
    if (!isElement(node)) return;
    result.push(node);
    for (const child of nodeChildren(node)) visit(child);
  };

  for (const child of fragment.childNodes) visit(child);
  return result;
}

function componentNames(fragment: HtmlFragment): string[] {
  const names = new Set<string>();

  for (const element of allElements(fragment)) {
    if (isCustomElement(element)) names.add(wrapperName(element.tagName.toLowerCase()));
  }

  return [...names].sort((a, b) => a.localeCompare(b));
}

function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function indent(value: string, spaces: number): string {
  const pad = ' '.repeat(spaces);
  return value
    .split('\n')
    .map((line) => (line ? `${pad}${line}` : line))
    .join('\n');
}

function litVariant(html: string): string {
  const escaped = html.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');

  return `import { html } from 'lit';\n\nhtml\`\n${indent(escaped, 2)}\n\`;`;
}

function reactVariant(html: string): string {
  const fragment = parseFragment(html);
  const names = componentNames(fragment);
  const roots = childElements(fragment);
  const serialized = roots.map((root) => serializeNode(root, 'react', 0));
  const body =
    roots.length > 1 ? `<>\n${indent(serialized.join('\n'), 2)}\n</>` : (serialized[0] ?? 'null');

  const imports =
    names.length > 0 ? `import { ${names.join(', ')} } from '@lumbre-ui/react';\n\n` : '';
  const inline = !body.includes('\n') && body.length <= 72;

  return `${imports}export function Example() {
  return ${inline ? body : `(\n${indent(body, 4)}\n  )`};
}`;
}

function vueVariant(html: string): string {
  const fragment = parseFragment(html);
  groupVueSlots(fragment);
  const names = componentNames(fragment);
  const roots = childElements(fragment);
  const body = indent(roots.map((root) => serializeNode(root, 'vue', 0)).join('\n'), 2);
  const script =
    names.length > 0
      ? `<script setup lang="ts">\nimport { ${names.join(', ')} } from '@lumbre-ui/vue';\n</script>\n\n`
      : '';

  return `${script}<template>\n${body}\n</template>`;
}

/**
 * Vue needs named slots as `<template #name>` children. HTML examples use the
 * native `slot` attribute, so the generator groups siblings by slot name and
 * moves them into one template per name.
 */
function groupVueSlots(fragment: HtmlFragment): void {
  for (const parent of allElements(fragment)) {
    const groups = new Map<string, HtmlElement[]>();

    for (const child of nodeChildren(parent)) {
      if (!isElement(child)) continue;
      const slot = attributeOf(child, 'slot');
      if (!slot) continue;

      child.attrs = (child.attrs ?? []).filter((attribute) => attribute.name !== 'slot');
      const elements = groups.get(slot);
      if (elements) elements.push(child);
      else groups.set(slot, [child]);
    }

    for (const [slot, elements] of groups) {
      const siblings = nodeChildren(parent);
      const index = siblings.indexOf(elements[0]!);
      const template: HtmlElement = {
        nodeName: 'template',
        tagName: 'template',
        attrs: [{ name: `v-slot:${slot}`, value: '' }],
        childNodes: [],
        content: { nodeName: '#document-fragment', childNodes: elements },
      };

      replaceChildren(
        parent,
        siblings.filter((sibling) => !elements.includes(sibling as HtmlElement)),
      );
      nodeChildren(parent).splice(index, 0, template);
    }
  }
}

function nodeChildren(element: HtmlElement): HtmlNode[] {
  if (element.tagName.toLowerCase() === 'template' && element.content) {
    return element.content.childNodes;
  }

  return element.childNodes ?? [];
}

function replaceChildren(element: HtmlElement, children: HtmlNode[]): void {
  if (element.tagName.toLowerCase() === 'template' && element.content) {
    element.content.childNodes = children;
    return;
  }

  element.childNodes = children;
}

function childElements(fragment: HtmlFragment): HtmlElement[] {
  return fragment.childNodes.filter(isElement);
}

function childrenOf(element: HtmlElement): HtmlNode[] {
  return nodeChildren(element).filter(
    (node) => isElement(node) || (isText(node) && node.value.trim() !== ''),
  );
}

function attributeOf(element: HtmlElement, name: string): string | undefined {
  return element.attrs?.find((attribute) => attribute.name === name)?.value;
}

function serializeNode(node: HtmlNode, target: 'react' | 'vue', depth: number): string {
  const pad = '  '.repeat(depth);

  if (isText(node)) {
    return `${pad}${escapeText(collapseWhitespace(node.value), target)}`;
  }

  if (!isElement(node)) return '';

  const element = node;
  const tag = target === 'react' ? reactTag(element) : vueTag(element);
  const attributes = serializeAttributes(element, target);
  const children = childrenOf(element);
  const open = `<${tag}${attributes}`;

  if (children.length === 0) {
    const selfClosing = target === 'react' || isSelfClosingInVue(element);
    return `${pad}${selfClosing ? `${open} />` : `${open}></${tag}>`}`;
  }

  if (children.every(isText)) {
    const text = escapeText(
      collapseWhitespace(children.map((child) => child.value).join(' ')),
      target,
    );
    return `${pad}${open}>${text}</${tag}>`;
  }

  const inner = children
    .map((child) => serializeNode(child, target, depth + 1))
    .filter(Boolean)
    .join('\n');

  return `${pad}${open}>\n${inner}\n${pad}</${tag}>`;
}

function reactTag(element: HtmlElement): string {
  return isCustomElement(element)
    ? wrapperName(element.tagName.toLowerCase())
    : element.tagName.toLowerCase();
}

function vueTag(element: HtmlElement): string {
  return isCustomElement(element)
    ? wrapperName(element.tagName.toLowerCase())
    : element.tagName.toLowerCase();
}

function isSelfClosingInVue(element: HtmlElement): boolean {
  return isCustomElement(element) || VOID_ELEMENTS.has(element.tagName.toLowerCase());
}

function serializeAttributes(element: HtmlElement, target: 'react' | 'vue'): string {
  return (element.attrs ?? [])
    .map((attribute) => serializeAttribute(element, attribute, target))
    .filter(Boolean)
    .join('');
}

function serializeAttribute(
  element: HtmlElement,
  attribute: HtmlAttribute,
  target: 'react' | 'vue',
): string {
  const property = isCustomElement(element)
    ? ATTRIBUTE_PROPERTIES.get(element.tagName.toLowerCase())?.get(attribute.name)
    : undefined;
  const name =
    property ??
    (target === 'react' ? reactAttributeName(attribute.name) : vueAttributeName(attribute.name));
  const value = attribute.value;

  if (target === 'vue' && name.startsWith('#')) return ` ${name}`;

  if (target === 'react' && name === 'style') {
    const style = reactStyle(value);
    return style ? ` style=${style}` : '';
  }

  if (value === '' && isBooleanAttribute(attribute.name)) return ` ${name}`;

  if (isBooleanAttribute(attribute.name) && (value === 'true' || value === 'false')) {
    return target === 'react' ? ` ${name}={${value}}` : ` :${name}="${value}"`;
  }

  if (isNumberAttribute(attribute.name) && /^-?\d+(?:\.\d+)?$/.test(value)) {
    return target === 'react' ? ` ${name}={${value}}` : ` :${name}="${value}"`;
  }

  return ` ${name}="${escapeAttribute(value)}"`;
}

function reactAttributeName(name: string): string {
  return REACT_ATTRIBUTE_NAMES[name] ?? name;
}

function vueAttributeName(name: string): string {
  return name.startsWith('v-slot:') ? `#${name.slice('v-slot:'.length)}` : name;
}

function isBooleanAttribute(name: string): boolean {
  return BOOLEAN_ATTRIBUTES.has(name) || NATIVE_BOOLEAN_ATTRIBUTES.has(name);
}

function isNumberAttribute(name: string): boolean {
  return NUMBER_ATTRIBUTES.has(name);
}

/** Converts a CSS declaration list into a React style object when possible. */
function reactStyle(value: string): string | null {
  const declarations = splitDeclarations(value);
  if (declarations.length === 0) return null;

  const entries: string[] = [];

  for (const declaration of declarations) {
    const separator = declaration.indexOf(':');
    if (separator <= 0) return null;

    const property = declaration.slice(0, separator).trim();
    const raw = declaration.slice(separator + 1).trim();
    if (!property || !raw) return null;

    const key = property.startsWith('--')
      ? `'${property}'`
      : property.replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase());

    entries.push(`${key}: '${raw.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`);
  }

  return `{{ ${entries.join(', ')} }}`;
}

/** Splits on top-level semicolons so values such as data URLs stay intact. */
function splitDeclarations(value: string): string[] {
  const declarations: string[] = [];
  let current = '';
  let quote: string | undefined;
  let depth = 0;

  for (const character of value) {
    if (quote) {
      current += character;
      if (character === quote) quote = undefined;
      continue;
    }

    if (character === '"' || character === "'") {
      quote = character;
      current += character;
      continue;
    }

    if (character === '(' || character === '[') depth += 1;
    else if (character === ')' || character === ']') depth = Math.max(0, depth - 1);
    else if (character === ';' && depth === 0) {
      declarations.push(current);
      current = '';
      continue;
    }

    current += character;
  }

  declarations.push(current);

  return declarations.map((declaration) => declaration.trim()).filter(Boolean);
}

function escapeText(value: string, target: 'react' | 'vue'): string {
  if (target === 'vue') {
    return value.replace(/[&<{}]/g, (character) => {
      if (character === '&') return '&amp;';
      if (character === '<') return '&lt;';
      return character === '{' ? '&#123;' : '&#125;';
    });
  }

  return value.replace(/[&<{}]/g, (character) => {
    if (character === '&') return '&amp;';
    if (character === '<') return '&lt;';
    return character === '{' ? "{'{'}" : "{'}'}";
  });
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}
