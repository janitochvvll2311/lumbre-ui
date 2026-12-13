import { describe, expect, it } from 'vitest';
import { resolveEditorShortcut } from './shortcuts.js';

describe('resolveEditorShortcut', () => {
  it('resolves save with Ctrl or Cmd and ignores Alt', () => {
    expect(resolveEditorShortcut({ key: 's', ctrlKey: true })).toBe('save');
    expect(resolveEditorShortcut({ key: 'S', metaKey: true })).toBe('save');
    expect(resolveEditorShortcut({ key: 's', ctrlKey: true, altKey: true })).toBeUndefined();
    expect(resolveEditorShortcut({ key: 's', ctrlKey: true }, { save: false })).toBeUndefined();
    expect(
      resolveEditorShortcut({ key: 's', ctrlKey: true, defaultPrevented: true }),
    ).toBeUndefined();
  });

  it('resolves Tab and Shift+Tab to indent actions', () => {
    expect(resolveEditorShortcut({ key: 'Tab' })).toBe('indent');
    expect(resolveEditorShortcut({ key: 'Tab', shiftKey: true })).toBe('outdent');
    expect(resolveEditorShortcut({ key: 'Tab' }, { tabBehavior: 'focus' })).toBeUndefined();
    expect(resolveEditorShortcut({ key: 'Tab', ctrlKey: true })).toBeUndefined();
    expect(resolveEditorShortcut({ key: 'Tab', altKey: true })).toBeUndefined();
  });

  it('resolves completions only when enabled', () => {
    expect(resolveEditorShortcut({ key: ' ', ctrlKey: true })).toBeUndefined();
    expect(resolveEditorShortcut({ key: ' ', metaKey: true }, { completions: true })).toBe(
      'completions',
    );
    expect(
      resolveEditorShortcut({ key: ' ', ctrlKey: true, altKey: true }, { completions: true }),
    ).toBeUndefined();
  });

  it('leaves unrelated keys alone', () => {
    expect(resolveEditorShortcut({ key: 'Enter' })).toBeUndefined();
    expect(resolveEditorShortcut({ key: 'a', ctrlKey: true })).toBeUndefined();
    expect(resolveEditorShortcut({ key: 'Escape' })).toBeUndefined();
  });
});
