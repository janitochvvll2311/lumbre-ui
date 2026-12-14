import { afterEach, describe, expect, it } from 'vitest';
import './image-preview.js';
import type { LmImagePreview } from './image-preview.js';

const DATA =
  'data:image/svg+xml;charset=utf-8,%3Csvg%20viewBox%3D%220%200%2010%2020%22%3E%3Crect%20width%3D%2210%22%20height%3D%2220%22%2F%3E%3C%2Fsvg%3E';

function createPreview(): LmImagePreview {
  const preview = document.createElement('lm-image-preview') as LmImagePreview;
  preview.src = DATA;
  preview.alt = 'Blue tile';
  preview.name = 'tile.svg';
  document.body.append(preview);
  return preview;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-image-preview', () => {
  it('renders a checkerboard preview and derived metadata', async () => {
    const preview = createPreview();
    await preview.updateComplete;
    expect(
      preview.shadowRoot?.querySelector('[part~="frame"]')?.classList.contains('checkerboard'),
    ).toBe(true);
    expect(preview.shadowRoot?.querySelector('img')?.getAttribute('alt')).toBe('Blue tile');
    const metadata = preview.shadowRoot?.querySelector('[part~="metadata"]')?.textContent ?? '';
    expect(metadata).toContain('tile.svg');
    expect(metadata).toContain('image/svg+xml');
    expect(metadata).toContain('B');
  });

  it('fills dimensions from explicit props or the loaded image', async () => {
    const preview = createPreview();
    preview.width = 320;
    preview.height = 180;
    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('[part~="metadata"]')?.textContent).toContain(
      '320 × 180 px',
    );
    const image = preview.shadowRoot?.querySelector<HTMLImageElement>('img');
    Object.defineProperty(image, 'naturalWidth', { value: 640 });
    Object.defineProperty(image, 'naturalHeight', { value: 480 });
    image?.dispatchEvent(new Event('load'));
    await preview.updateComplete;
    preview.width = 0;
    preview.height = 0;
    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('[part~="metadata"]')?.textContent).toContain(
      '640 × 480 px',
    );
  });

  it('shows empty, unsafe and failed states', async () => {
    const preview = createPreview();
    preview.src = '';
    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('[part~="empty"]')?.textContent).toContain('No image');

    preview.src = 'javascript:alert(1)';
    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain(
      'Unsupported image source',
    );

    preview.src = 'missing.png';
    await preview.updateComplete;
    preview.shadowRoot?.querySelector('img')?.dispatchEvent(new Event('error'));
    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('[role="alert"]')?.textContent).toContain(
      'Image could not be loaded',
    );
  });

  it('can disable the checkerboard and handle unsupported sizes', async () => {
    const preview = createPreview();
    preview.checkerboard = false;
    preview.size = 2048;
    await preview.updateComplete;
    expect(
      preview.shadowRoot?.querySelector('[part~="frame"]')?.classList.contains('checkerboard'),
    ).toBe(false);
    expect(preview.shadowRoot?.querySelector('[part~="metadata"]')?.textContent).toContain(
      '2.0 kB',
    );
  });
});
