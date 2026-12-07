import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface LazyContentOptions {
  /** Whether the content should be materialized now. */
  active: () => boolean;
  /** Returns the template to clone. Defaults to the first direct `<template>` child. */
  template?: () => HTMLTemplateElement | null;
  /** Where the cloned fragment is appended. Defaults to the host. */
  container?: () => Node | null;
  /** Runs after the fragment is appended. */
  onHydrate?: (fragment: DocumentFragment) => void;
}

/**
 * Materializes light DOM content from a `<template>` the first time a host is
 * active.
 *
 * It is layout-agnostic: tabs, accordions and any other deferred region can use
 * it. Before hydration the template content is inert and its custom elements
 * are not upgraded; after hydration the content stays mounted while the host
 * lives.
 */
export class LazyContentController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement;
  private readonly options: LazyContentOptions;
  private materialized = false;

  constructor(host: ReactiveControllerHost & HTMLElement, options: LazyContentOptions) {
    this.host = host;
    this.options = options;
    host.addController(this);
  }

  /** Whether the template has already been cloned. */
  get hydrated(): boolean {
    return this.materialized;
  }

  hostUpdated(): void {
    if (this.options.active()) this.hydrate();
  }

  /**
   * Clones the template into the host. Returns `true` when content was
   * materialized and `false` when it was already hydrated or no template
   * exists yet.
   */
  hydrate(): boolean {
    if (this.materialized) return false;
    const template = this.options.template?.() ?? this.defaultTemplate();
    if (!template) return false;

    const container = this.options.container?.() ?? this.host;
    if (!container) return false;

    this.materialized = true;
    const fragment = template.content.cloneNode(true) as DocumentFragment;
    template.remove();
    container.appendChild(fragment);
    this.options.onHydrate?.(fragment);
    return true;
  }

  private defaultTemplate(): HTMLTemplateElement | null {
    const children = this.host.children ? Array.from(this.host.children) : [];
    return (
      (children.find((child): child is HTMLTemplateElement => child.localName === 'template') as
        HTMLTemplateElement | undefined) ?? null
    );
  }
}
