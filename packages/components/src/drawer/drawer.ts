import type { PropertyValues } from 'lit';
import { defineElement } from '@lumbre-ui/core';
import { LumbreModalElement, modalStyles } from '@lumbre-ui/core/modal';
import { enableLocaleUpdates, msg } from '@lumbre-ui/core/i18n';
import { drawerStyles } from './drawer.styles.js';

export type DrawerPlacement = 'start' | 'end' | 'top' | 'bottom';
export type DrawerSize = 'sm' | 'md' | 'lg';

/**
 * A modal drawer anchored to a viewport edge.
 *
 * @summary Side or edge modal with native dialog semantics.
 *
 * @customElement lm-drawer
 *
 * @slot - Drawer body.
 * @slot header - Header content. Takes precedence over `label`.
 * @slot footer - Footer actions.
 *
 * @part dialog - The native dialog surface.
 * @part header - The header wrapper.
 * @part title - The title element.
 * @part close - The close button.
 * @part body - The body wrapper.
 * @part footer - The footer wrapper.
 *
 * @cssprop --lm-drawer-size - Inline size for start/end drawers.
 * @cssprop --lm-drawer-max-block - Maximum height for top/bottom drawers.
 * @cssprop --lm-drawer-radius - Radius for top/bottom drawers.
 *
 * @fires lm-open - Emitted when the drawer opens. `detail` includes placement and size.
 * @fires lm-before-close - Cancelable before closing. `detail.reason` is the source.
 * @fires lm-close - Emitted when the drawer closes. `detail.reason` is the source.
 */
export class LmDrawer extends LumbreModalElement {
  static styles = [modalStyles, drawerStyles];

  static properties = {
    ...LumbreModalElement.properties,
    placement: { type: String, reflect: true },
    size: { type: String, reflect: true },
  };

  /** Edge where the drawer is anchored. */
  declare placement: DrawerPlacement;
  /** Drawer width for start/end placements. */
  declare size: DrawerSize;

  constructor() {
    super();
    this.placement = 'end';
    this.size = 'md';
    enableLocaleUpdates(this);
  }

  protected override get closeLabel(): string {
    return msg('Close', { id: 'dialog.close' });
  }

  protected override openDetail(): Record<string, unknown> {
    return { placement: this.placement, size: this.size };
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    this.dataset.placement = this.placement;
  }
}

defineElement('lm-drawer', LmDrawer);

declare global {
  interface HTMLElementTagNameMap {
    'lm-drawer': LmDrawer;
  }
}
