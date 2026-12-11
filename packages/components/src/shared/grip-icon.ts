import { svg } from 'lit';

/** Decorative grip used by draggable panel and tab handles. */
export const gripIcon = svg`<svg
  viewBox="0 0 24 24"
  fill="currentColor"
  aria-hidden="true"
  focusable="false"
>
  <circle cx="9" cy="6" r="1.35" />
  <circle cx="15" cy="6" r="1.35" />
  <circle cx="9" cy="12" r="1.35" />
  <circle cx="15" cy="12" r="1.35" />
  <circle cx="9" cy="18" r="1.35" />
  <circle cx="15" cy="18" r="1.35" />
</svg>`;
