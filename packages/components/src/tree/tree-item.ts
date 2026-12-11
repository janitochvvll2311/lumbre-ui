import { html } from 'lit';
import { defineElement, LumbreItemElement } from '@lumbre-ui/core';
import { msg } from '@lumbre-ui/core/i18n';
import { treeItemStyles } from './tree.styles.js';

/**
 * A node inside `lm-tree`.
 *
 * Nested `lm-tree-item` elements go in the default slot. Use `has-children` for
 * lazy nodes that have no children loaded yet.
 *
 * @summary Tree node with expansion and selection.
 *
 * @customElement lm-tree-item
 *
 * @slot - Nested `lm-tree-item` elements.
 * @slot media - Leading media.
 * @slot label - Node label.
 *
 * @part row - The node row.
 * @part toggle - The expand/collapse control.
 * @part media - Leading media wrapper.
 * @part label - Node label.
 * @part group - Nested children group.
 *
 * @fires lm-toggle - Emitted when the node is expanded or collapsed.
 */
export class LmTreeItem extends LumbreItemElement {
  static styles = treeItemStyles;

  static properties = {
    ...LumbreItemElement.properties,
    expanded: { type: Boolean, reflect: true },
    hasChildren: { attribute: 'has-children', type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
  };

  /** Whether the node is expanded. */
  declare expanded: boolean;
  /** True when the node has children that may not be loaded yet. */
  declare hasChildren: boolean;
  /** Whether the node is selected. Managed by `lm-tree`. */
  declare selected: boolean;

  constructor() {
    super();
    this.expanded = false;
    this.hasChildren = false;
    this.selected = false;
  }

  /**
   * Whether the node shows an expand control.
   *
   * The first render ignores nested light-DOM children so the server and the
   * client agree during hydration. `firstUpdated` requests a second render
   * when nested items are present.
   */
  get hasNestedItems(): boolean {
    return (
      this.hasChildren ||
      (this.hasUpdated && [...this.children].some((child) => child.localName === 'lm-tree-item'))
    );
  }

  protected override firstUpdated(): void {
    if ([...this.children].some((child) => child.localName === 'lm-tree-item')) {
      this.requestUpdate();
    }
  }

  private readonly handleSlotChange = (): void => {
    this.requestUpdate();
  };

  private readonly handleToggle = (event: MouseEvent): void => {
    event.preventDefault();
    event.stopPropagation();
    this.expanded = !this.expanded;
    this.emit('lm-toggle', { value: this.value, expanded: this.expanded });
  };

  protected override render() {
    const hasChildren = this.hasNestedItems;
    return html`
      <div part="row" class="row">
        ${
          hasChildren
            ? html`<button
                part="toggle"
                class="toggle"
                type="button"
                aria-expanded=${this.expanded ? 'true' : 'false'}
                aria-label=${
                  this.expanded
                    ? msg('Collapse', { id: 'tree.collapse' })
                    : msg('Expand', { id: 'tree.expand' })
                }
                @click=${this.handleToggle}
              ></button>`
            : html`<span class="spacer"></span>`
        }
        <span part="media" class="media"><slot name="media"></slot></span>
        <span part="label" class="label"><slot name="label">${this.label}</slot></span>
      </div>
      <div part="group" class="group" role="group" ?hidden=${!this.expanded}>
        <slot @slotchange=${this.handleSlotChange}></slot>
      </div>
    `;
  }
}

defineElement('lm-tree-item', LmTreeItem);

declare global {
  interface HTMLElementTagNameMap {
    'lm-tree-item': LmTreeItem;
  }
}
