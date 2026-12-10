import { html } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  registerFilePreviewRenderer,
  unregisterFilePreviewRenderer,
  type FilePreviewRenderer,
  type LmFilePreview,
} from './file-preview.js';
import './file-preview.js';

const disposers: Array<() => void> = [];

function file(name: string, type = '', content = 'content'): File {
  return new File([content], name, { type });
}

function createPreview(options: Partial<LmFilePreview> = {}): LmFilePreview {
  const preview = document.createElement('lm-file-preview') as LmFilePreview;
  Object.assign(preview, options);
  document.body.append(preview);
  return preview;
}

function renderer(overrides: Partial<FilePreviewRenderer> = {}): FilePreviewRenderer {
  return {
    id: `test-${Math.random().toString(36).slice(2)}`,
    test: () => true,
    render: () => html`<span part="test">custom</span>`,
    ...overrides,
  };
}

function register(value: FilePreviewRenderer): FilePreviewRenderer {
  disposers.push(registerFilePreviewRenderer(value));
  return value;
}

afterEach(() => {
  document.body.replaceChildren();
  while (disposers.length) disposers.pop()?.();
  vi.restoreAllMocks();
});

describe('lm-file-preview', () => {
  it('shows the icon fallback without a file', async () => {
    const preview = createPreview({ name: 'photo.png' });
    await preview.updateComplete;

    expect(preview.shadowRoot?.querySelector('[part~="fallback"] lm-file-icon')).not.toBeNull();
    expect(preview.shadowRoot?.querySelector('[part~="error"]')).toBeNull();
  });

  it('renders images through an object URL with an accessible alternative', async () => {
    const create = vi.spyOn(URL, 'createObjectURL');
    const preview = createPreview({
      file: file('photo.png', 'image/png'),
      alt: 'Profile photo',
    });
    await preview.updateComplete;

    const image = preview.shadowRoot?.querySelector<HTMLImageElement>('[part~="image"]');
    expect(image).not.toBeNull();
    expect(image?.getAttribute('alt')).toBe('Profile photo');
    expect(image?.getAttribute('src')).toBe(create.mock.results[0]?.value);
  });

  it('uses the file name when no alternative is provided', async () => {
    const preview = createPreview({ file: file('photo.png', 'image/png') });
    await preview.updateComplete;

    expect(preview.shadowRoot?.querySelector('[part~="image"]')?.getAttribute('alt')).toBe(
      'photo.png',
    );
  });

  it('reuses the object URL for the same file and revokes it when the file changes', async () => {
    const create = vi.spyOn(URL, 'createObjectURL');
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const preview = createPreview({ file: file('photo.png', 'image/png') });
    await preview.updateComplete;
    await preview.updateComplete;

    expect(create).toHaveBeenCalledTimes(1);
    const url = create.mock.results[0]?.value as string;

    preview.file = file('other.png', 'image/png');
    await preview.updateComplete;

    expect(revoke).toHaveBeenCalledWith(url);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('revokes the object URL when it is disconnected', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const preview = createPreview({ file: file('photo.png', 'image/png') });
    await preview.updateComplete;
    const url = preview.shadowRoot?.querySelector('[part~="image"]')?.getAttribute('src');

    preview.remove();

    expect(revoke).toHaveBeenCalledWith(url);
  });

  it('recreates resources when it is reconnected', async () => {
    const create = vi.spyOn(URL, 'createObjectURL');
    const preview = createPreview({ file: file('photo.png', 'image/png') });
    await preview.updateComplete;
    const first = preview.shadowRoot?.querySelector('[part~="image"]')?.getAttribute('src');

    preview.remove();
    document.body.append(preview);
    await preview.updateComplete;

    const second = preview.shadowRoot?.querySelector('[part~="image"]')?.getAttribute('src');
    expect(create).toHaveBeenCalledTimes(2);
    expect(second).not.toBe(first);
  });

  it('renders text through the bounded and cached readText helper', async () => {
    const preview = createPreview({
      file: file('notes.txt', 'text/plain', 'Hello preview'),
      maxTextLength: 5,
    });
    await vi.waitFor(() =>
      expect(preview.shadowRoot?.querySelector('[part~="text"]')?.textContent).toBe('Hello'),
    );

    expect(preview.shadowRoot?.querySelector('[part~="fallback"]')).toBeNull();
  });

  it('renders audio and video with native controls', async () => {
    const audio = createPreview({ file: file('track.mp3', 'audio/mpeg') });
    await audio.updateComplete;

    expect(audio.shadowRoot?.querySelector('[part~="audio"]')?.hasAttribute('controls')).toBe(true);

    const video = createPreview({ file: file('clip.mp4', 'video/mp4') });
    await video.updateComplete;

    expect(video.shadowRoot?.querySelector('[part~="video"]')?.hasAttribute('controls')).toBe(true);
  });

  it('prefers instance renderers over the global registry and built-ins', async () => {
    register(renderer({ id: 'global-custom', render: () => html`<b>global</b>` }));
    const instance = renderer({ id: 'instance-custom', render: () => html`<b>instance</b>` });
    const preview = createPreview({
      file: file('photo.png', 'image/png'),
      renderers: [instance],
    });
    await preview.updateComplete;

    expect(preview.selectedRenderer.id).toBe('instance-custom');
    expect(preview.shadowRoot?.querySelector('b')?.textContent).toBe('instance');
  });

  it('sorts global renderers by priority and allows opting out with a disposer', async () => {
    const low = register(renderer({ id: 'low', priority: 1, render: () => html`<i>low</i>` }));
    const high = register(renderer({ id: 'high', priority: 10, render: () => html`<i>high</i>` }));
    const preview = createPreview({ file: file('data.bin', 'application/octet-stream') });
    await preview.updateComplete;

    expect(preview.selectedRenderer.id).toBe('high');
    expect(preview.shadowRoot?.querySelector('i')?.textContent).toBe('high');

    expect(unregisterFilePreviewRenderer(high.id)).toBe(true);
    expect(unregisterFilePreviewRenderer(low.id)).toBe(true);
    disposers.length = 0;

    preview.name = 'data.bin';
    await preview.updateComplete;
    expect(preview.selectedRenderer.id).toBe('icon');
  });

  it('honors an explicit renderer id', async () => {
    const preview = createPreview({
      file: file('photo.png', 'image/png'),
      renderer: 'text',
    });
    await preview.updateComplete;

    expect(preview.selectedRenderer.id).toBe('text');
  });

  it('passes the render context and supports explicit failure', async () => {
    let contextName = '';
    const preview = createPreview({
      file: file('archive.zip', 'application/zip'),
      name: 'bundle.zip',
      alt: 'Release bundle',
      renderers: [
        renderer({
          render: (context) => {
            contextName = context.name;
            context.fail();
            return html`<span>unused</span>`;
          },
        }),
      ],
    });
    await preview.updateComplete;

    expect(contextName).toBe('bundle.zip');
    expect(preview.shadowRoot?.querySelector('[part~="fallback"]')).not.toBeNull();
    expect(preview.shadowRoot?.querySelector('[part~="error"]')?.textContent?.trim()).toBe(
      'Preview unavailable',
    );
  });

  it('falls back to the icon when a renderer throws', async () => {
    const preview = createPreview({
      file: file('notes.txt', 'text/plain'),
      renderers: [
        renderer({
          render: () => {
            throw new Error('boom');
          },
        }),
      ],
    });
    await preview.updateComplete;

    expect(preview.shadowRoot?.querySelector('[part~="error"]')).not.toBeNull();
    expect(preview.shadowRoot?.querySelector('[part~="fallback"] lm-file-icon')).not.toBeNull();
  });

  it('falls back to the icon when an async renderer rejects', async () => {
    const preview = createPreview({
      file: file('notes.txt', 'text/plain'),
      renderers: [renderer({ render: async () => Promise.reject(new Error('boom')) })],
    });

    await vi.waitFor(() =>
      expect(preview.shadowRoot?.querySelector('[part~="error"]')).not.toBeNull(),
    );
    expect(preview.shadowRoot?.querySelector('[part~="fallback"] lm-file-icon')).not.toBeNull();
  });

  it('falls back to the icon when an image cannot be decoded', async () => {
    const preview = createPreview({ file: file('broken.png', 'image/png') });
    await preview.updateComplete;

    preview.shadowRoot?.querySelector('[part~="image"]')?.dispatchEvent(new Event('error'));

    await preview.updateComplete;
    expect(preview.shadowRoot?.querySelector('[part~="error"]')).not.toBeNull();
  });
});
