import { afterEach, describe, expect, it } from 'vitest';
import { createMapMarkerElement } from './map-marker.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('createMapMarkerElement in the browser', () => {
  it('keeps the pin tip anchored when MapLibre translates the marker on zoom', () => {
    const container = document.createElement('div');
    container.style.cssText =
      'position:fixed;inset-block-start:0;inset-inline-start:0;inline-size:400px;block-size:300px;';
    const button = createMapMarkerElement(
      document,
      { id: 'madrid', lng: -3.7, lat: 40.4, label: 'Madrid' },
      '#4666e0',
      () => undefined,
    );
    button.style.position = 'absolute';
    button.style.insetBlockStart = '0';
    button.style.insetInlineStart = '0';
    button.style.transform = 'translate(-50%, -100%) translate(200px, 150px)';
    container.append(button);
    document.body.append(container);

    const pin = button.firstElementChild as HTMLElement;
    const buttonRect = button.getBoundingClientRect();
    const pinRect = pin.getBoundingClientRect();
    expect(buttonRect.left + buttonRect.width / 2).toBeCloseTo(200, 0);
    expect(buttonRect.bottom).toBeCloseTo(150, 0);
    expect(pinRect.left + pinRect.width / 2).toBeCloseTo(200, 0);
    expect(pinRect.bottom).toBeCloseTo(150, 0);

    button.style.transform = 'translate(-50%, -100%) translate(300px, 220px)';
    const zoomedButton = button.getBoundingClientRect();
    const zoomedPin = pin.getBoundingClientRect();
    expect(zoomedButton.left + zoomedButton.width / 2).toBeCloseTo(300, 0);
    expect(zoomedButton.bottom).toBeCloseTo(220, 0);
    expect(zoomedPin.left + zoomedPin.width / 2).toBeCloseTo(300, 0);
    expect(zoomedPin.bottom).toBeCloseTo(220, 0);
  });
});
