import { afterEach, describe, expect, it, vi } from 'vitest';
import './dropzone.js';
import type { LmDropzone } from './dropzone.js';
import type { DropResult } from '@lumbre-ui/core';

function makeTransfer(files: File[] = []): DataTransfer {
  return {
    types: files.length ? ['Files'] : [],
    files,
    getData: () => '',
    items: [],
  } as unknown as DataTransfer;
}

function drop(host: HTMLElement, transfer: DataTransfer): void {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: transfer });
  host.dispatchEvent(event);
}

function file(name: string): File {
  return new File(['abc'], name, { type: 'text/plain' });
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('lm-dropzone', () => {
  it('renders a labelled drop region with a hint', async () => {
    const zone = document.createElement('lm-dropzone') as LmDropzone;
    document.body.append(zone);
    await zone.updateComplete;

    const base = zone.shadowRoot?.querySelector('.base');
    expect(base?.getAttribute('role')).toBe('group');
    expect(base?.getAttribute('aria-label')).toBe('Drop zone');
    expect(base?.textContent).toContain('Drop files, links or items here');
  });

  it('uses the provided label and slot', async () => {
    const zone = document.createElement('lm-dropzone') as LmDropzone;
    zone.label = 'Upload area';
    zone.textContent = 'Custom content';
    document.body.append(zone);
    await zone.updateComplete;

    expect(zone.shadowRoot?.querySelector('.base')?.getAttribute('aria-label')).toBe('Upload area');
    expect(zone.textContent).toBe('Custom content');
  });

  it('validates files and emits a generic drop', async () => {
    const zone = document.createElement('lm-dropzone') as LmDropzone;
    zone.accept = 'text/plain';
    document.body.append(zone);
    await zone.updateComplete;

    expect(zone.validate([file('a.txt')]).accepted).toHaveLength(1);

    const detail = vi.fn();
    zone.addEventListener('lm-drop', detail);
    drop(zone, makeTransfer([file('a.txt')]));
    await new Promise((resolve) => setTimeout(resolve, 0));

    const result = (detail.mock.lastCall?.[0] as CustomEvent<DropResult>).detail;
    expect(result.accepted).toBe(true);
    expect(result.files.map((item) => item.name)).toEqual(['a.txt']);
  });

  it('tracks the active drag attribute', async () => {
    const zone = document.createElement('lm-dropzone') as LmDropzone;
    document.body.append(zone);
    await zone.updateComplete;

    const enter = new Event('dragenter', { bubbles: true, cancelable: true });
    Object.defineProperty(enter, 'dataTransfer', {
      value: makeTransfer([file('a.txt')]),
    });
    zone.dispatchEvent(enter);
    expect(zone.hasAttribute('data-drop-active')).toBe(true);
    expect(zone.dragging).toBe(true);

    const leave = new Event('dragleave', { bubbles: true, cancelable: true });
    Object.defineProperty(leave, 'dataTransfer', {
      value: makeTransfer([file('a.txt')]),
    });
    zone.dispatchEvent(leave);
    expect(zone.hasAttribute('data-drop-active')).toBe(false);
  });

  it('ignores drops while disabled', async () => {
    const zone = document.createElement('lm-dropzone') as LmDropzone;
    zone.disabled = true;
    document.body.append(zone);
    await zone.updateComplete;

    const onDrop = vi.fn();
    zone.addEventListener('lm-drop', onDrop);
    drop(zone, makeTransfer([file('a.txt')]));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(onDrop).not.toHaveBeenCalled();
    expect(zone.hasAttribute('data-drop-active')).toBe(false);
  });
});
