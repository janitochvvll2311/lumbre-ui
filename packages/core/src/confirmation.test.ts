import { describe, expect, it, vi } from 'vitest';
import { ConfirmationState, requiresConfirmation } from './confirmation.js';

describe('requiresConfirmation', () => {
  it('resolves auto by presentation and honors explicit overrides', () => {
    expect(requiresConfirmation('auto', 'sheet')).toBe(true);
    expect(requiresConfirmation('auto', 'popover')).toBe(false);
    expect(requiresConfirmation('always', 'popover')).toBe(true);
    expect(requiresConfirmation('never', 'sheet')).toBe(false);
  });
});

describe('ConfirmationState', () => {
  it('writes through when no confirmation is required', () => {
    const write = vi.fn();
    const draft = new ConfirmationState<string>({
      mode: () => 'auto',
      presentation: () => 'popover',
      read: () => 'a',
      write,
    });

    draft.open();
    draft.update('b');

    expect(write).toHaveBeenCalledWith('b', true);
  });

  it('keeps a draft, commits it and restores it on cancel', () => {
    let value = 'a';
    const write = vi.fn((next: string) => {
      value = next;
    });
    const draft = new ConfirmationState<string>({
      mode: () => 'always',
      presentation: () => 'popover',
      read: () => value,
      write,
    });

    draft.open();
    draft.update('b');
    expect(value).toBe('a');
    expect(draft.value).toBe('b');

    draft.confirm();
    expect(value).toBe('b');
    expect(write).toHaveBeenLastCalledWith('b', true);

    draft.open();
    draft.update('c');
    draft.cancel();
    expect(value).toBe('b');
    expect(write).toHaveBeenLastCalledWith('b', false);
  });

  it('does not emit when the confirmed draft equals the snapshot', () => {
    const write = vi.fn();
    const draft = new ConfirmationState<string>({
      mode: () => 'always',
      presentation: () => 'sheet',
      read: () => 'a',
      write,
    });

    draft.open();
    draft.update('a');
    draft.confirm();

    expect(write).toHaveBeenCalledWith('a', false);
  });

  it('supports object values with a custom equality check', () => {
    let value = { start: 'a', end: 'b' };
    const write = vi.fn((next: { start: string; end: string }) => {
      value = next;
    });
    const draft = new ConfirmationState({
      mode: () => 'always',
      presentation: () => 'sheet',
      read: () => value,
      write,
      equals: (a, b) => a.start === b.start && a.end === b.end,
    });

    draft.open();
    draft.update({ start: 'a', end: 'b' });
    draft.confirm();

    expect(write).toHaveBeenCalledWith({ start: 'a', end: 'b' }, false);
  });
});
