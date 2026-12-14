import type { MapMarker } from './map-types.js';

/**
 * Creates the DOM button used by the MapLibre adapter for one marker.
 *
 * MapLibre positions marker elements by setting their inline `transform`.
 * The pin shape must therefore live in a child element: an individual CSS
 * `rotate` property on the positioned element is composed with MapLibre's
 * transform and makes the pin drift away from its coordinate while zooming.
 */
export function createMapMarkerElement(
  document: Document,
  marker: MapMarker,
  color: string,
  onSelect: (id: string) => void,
): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'lm-map-marker';
  button.dataset.markerId = marker.id;
  button.setAttribute('aria-label', marker.label ?? marker.id);
  button.style.cssText = [
    'display:grid',
    'place-items:center',
    'inline-size:2.125rem',
    'block-size:2.125rem',
    'box-sizing:border-box',
    'padding:0',
    'border:0',
    'background:transparent',
    'cursor:pointer',
  ].join(';');
  const pin = document.createElement('span');
  pin.setAttribute('aria-hidden', 'true');
  pin.style.cssText = [
    'display:block',
    'box-sizing:border-box',
    'inline-size:1.5rem',
    'block-size:1.5rem',
    'border:2px solid #fff',
    'border-radius:50% 50% 50% 0',
    'background:' + color,
    'box-shadow:0 1px 4px rgb(0 0 0 / 0.35)',
    'rotate:-45deg',
    'pointer-events:none',
  ].join(';');
  button.append(pin);
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    onSelect(marker.id);
  });
  return button;
}
