import { css } from 'lit';
import { getLocale } from '@lumbre-ui/core/i18n';

/** Shared presentation for text formatting primitives. */
export const formatStyles = css`
  :host {
    display: inline;
  }

  .base {
    font: inherit;
    white-space: nowrap;
  }
`;

/** Resolves the component override or the active Lumbre locale. */
export function formatLocale(locale: string): string {
  return locale || getLocale();
}
