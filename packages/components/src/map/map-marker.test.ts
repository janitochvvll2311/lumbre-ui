import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMapMarkerElement } from './map-marker.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('createMapMarkerElement', () => {
  it('keeps rotation on the inner pin so MapLibre can position the outer marker', () => {
    const onSelect = vi.fn();
    const button = createMapMarkerElement(
      document,
      { id: 'madrid', lng: -3.7, lat: 40.4, label: 'Madrid' },
      '#4666e0',
      onSelect,
    );
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('aria-label')).toBe('Madrid');
    expect(button.style.rotate).toBe('');
    expect(button.style.transform).toBe('');
    expect(button.style.cssText).not.toContain('rotate');
    const pin = button.firstElementChild as HTMLElement;
    expect(pin.getAttribute('aria-hidden')).toBe('true');
    expect(pin.style.rotate).toBe('-45deg');

    const parentClick = vi.fn();
    document.body.addEventListener('click', parentClick);
    document.body.append(button);
    button.click();
    expect(onSelect).toHaveBeenCalledWith('madrid');
    expect(parentClick).not.toHaveBeenCalled();
  });
});
