import { describe, expect, it, vi } from 'vitest';
import { CommandHistory, LocalPromptHistory, type HistoryEntry } from '@lumbre-ui/core/history';

function insert(text: string, at: number): HistoryEntry<string> {
  return {
    label: `insert ${text}`,
    apply: (state) => state.slice(0, at) + text + state.slice(at),
    revert: (state) => state.slice(0, at) + state.slice(at + text.length),
  };
}

function replace(from: string, to: string): HistoryEntry<string> {
  return {
    apply: (state) => state.replace(from, to),
    revert: (state) => state.replace(to, from),
  };
}

describe('CommandHistory', () => {
  it('applies entries and walks back and forward', () => {
    const history = new CommandHistory<string>();
    const applied = history.execute(insert('a', 0), '');

    expect(applied).toBe('a');
    expect(history.canUndo).toBe(true);
    expect(history.canRedo).toBe(false);
    expect(history.undo(applied)).toBe('');
    expect(history.canUndo).toBe(false);
    expect(history.canRedo).toBe(true);
    expect(history.redo('')).toBe('a');
  });

  it('returns the same state when there is nothing to undo or redo', () => {
    const history = new CommandHistory<string>();

    expect(history.undo('value')).toBe('value');
    expect(history.redo('value')).toBe('value');
  });

  it('drops the furthest step when the limit is reached', () => {
    const history = new CommandHistory<number[]>({ limit: 2 });
    let state: number[] = [];
    state = history.execute({ apply: (s) => [...s, 1], revert: (s) => s.slice(0, -1) }, state);
    state = history.execute({ apply: (s) => [...s, 2], revert: (s) => s.slice(0, -1) }, state);
    state = history.execute({ apply: (s) => [...s, 3], revert: (s) => s.slice(0, -1) }, state);

    expect(history.undo(state)).toEqual([1, 2]);
    expect(history.undo([1, 2])).toEqual([1]);
    expect(history.canUndo).toBe(false);
  });

  it('keeps every step when the limit is not positive', () => {
    const history = new CommandHistory<string>({ limit: 0 });
    let state = '';
    for (const letter of 'abc') state = history.execute(insert(letter, state.length), state);

    expect(history.undo(state)).toBe('ab');
    expect(history.undo('ab')).toBe('a');
    expect(history.undo('a')).toBe('');
  });

  it('clamps a fractional limit below one to a single step', () => {
    const history = new CommandHistory<string>({ limit: 0.5 });
    const applied = history.execute(insert('a', 0), '');

    expect(history.canUndo).toBe(true);
    expect(history.undo(applied)).toBe('');
  });

  it('exposes the labels of the next undo and redo steps', () => {
    const history = new CommandHistory<string>();

    expect(history.undoLabel).toBeUndefined();
    expect(history.redoLabel).toBeUndefined();

    const applied = history.execute(insert('a', 0), '');
    expect(history.undoLabel).toBe('insert a');

    history.undo(applied);
    expect(history.undoLabel).toBeUndefined();
    expect(history.redoLabel).toBe('insert a');
  });

  it('coalesces a burst into a single undo step', () => {
    const history = new CommandHistory<string>({
      coalesce: (previous, next) =>
        previous.label?.startsWith('insert') === true && next.label?.startsWith('insert') === true,
    });

    const first = history.execute(insert('a', 0), '');
    const second = history.execute(insert('b', 1), first);
    const third = history.execute(insert('c', 2), second);

    expect(third).toBe('abc');
    expect(history.undo(third)).toBe('');
  });

  it('discards the redo stack after a new entry', () => {
    const history = new CommandHistory<string>();
    const first = history.execute(insert('a', 0), '');
    const undone = history.undo(first);
    history.execute(insert('b', 0), undone);

    expect(history.canRedo).toBe(false);
  });

  it('applies a batch as one undo step', () => {
    const history = new CommandHistory<string>();
    const applied = history.batch([insert('a', 0), insert('b', 1), replace('ab', 'ab!')], '');

    expect(applied).toBe('ab!');
    expect(history.undo(applied)).toBe('');
    expect(history.canUndo).toBe(false);
  });

  it('ignores an empty batch', () => {
    const history = new CommandHistory<string>();
    const listener = vi.fn();
    history.subscribe(listener);

    expect(history.batch([], 'value')).toBe('value');
    expect(history.canUndo).toBe(false);
    expect(listener).not.toHaveBeenCalled();
  });

  it('keeps a snapshot of the batch entries', () => {
    const history = new CommandHistory<string>();
    const entries = [insert('a', 0), insert('b', 1)];
    const applied = history.batch(entries, '');

    entries.length = 0;

    expect(history.undo(applied)).toBe('');
  });

  it('notifies subscribers until they unsubscribe', () => {
    const history = new CommandHistory<string>();
    const listener = vi.fn();
    const unsubscribe = history.subscribe(listener);

    const applied = history.execute(insert('a', 0), '');
    history.undo(applied);
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    history.redo('');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('clears both stacks and notifies once', () => {
    const history = new CommandHistory<string>();
    const applied = history.execute(insert('a', 0), '');
    history.undo(applied);
    const listener = vi.fn();
    history.subscribe(listener);

    history.clear();

    expect(history.canUndo).toBe(false);
    expect(history.canRedo).toBe(false);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(history.clear()).toBeUndefined();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('does not mutate the state it receives', () => {
    const history = new CommandHistory<readonly string[]>();
    const initial = Object.freeze(['a']);
    const entry: HistoryEntry<readonly string[]> = {
      apply: (state) => [...state, 'b'],
      revert: (state) => state.slice(0, -1),
    };

    const next = history.execute(entry, initial);

    expect(initial).toEqual(['a']);
    expect(next).toEqual(['a', 'b']);
  });
});

describe('LocalPromptHistory', () => {
  it('records submitted entries oldest first and ignores empty lines', () => {
    const history = new LocalPromptHistory();

    history.add('one');
    history.add('two');
    history.add('');

    expect(history.entries()).toEqual(['one', 'two']);
  });

  it('trims the oldest entries when the limit is reached', () => {
    const history = new LocalPromptHistory({ limit: 2 });

    history.add('one');
    history.add('two');
    history.add('three');

    expect(history.entries()).toEqual(['two', 'three']);
  });

  it('clears and notifies subscribers', () => {
    const history = new LocalPromptHistory();
    const listener = vi.fn();
    const unsubscribe = history.subscribe(listener);

    history.add('a');
    history.clear();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(history.entries()).toEqual([]);

    unsubscribe();
    history.add('b');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('keeps every entry when the limit is not positive', () => {
    const history = new LocalPromptHistory({ limit: 0 });
    for (const entry of ['a', 'b', 'c']) history.add(entry);

    expect(history.entries()).toEqual(['a', 'b', 'c']);
  });
});

describe('CommandHistory stack maintenance', () => {
  it('drops the redo stack without touching undo', () => {
    const history = new CommandHistory<string>();
    const first = history.execute(insert('a', 0), '');
    history.execute(insert('b', 1), first);
    history.undo('ab');
    expect(history.canRedo).toBe(true);
    expect(history.canUndo).toBe(true);

    history.discardFuture();

    expect(history.canRedo).toBe(false);
    expect(history.canUndo).toBe(true);
  });

  it('amends the last step without changing the stack lengths', () => {
    const history = new CommandHistory<string>();
    const applied = history.execute(insert('a', 0), '');
    history.execute(insert('b', 1), applied);
    history.undo('ab');
    expect(history.canRedo).toBe(true);

    history.amend((entry) => ({ apply: () => 'replaced', revert: entry.revert }));

    expect(history.canUndo).toBe(true);
    expect(history.canRedo).toBe(true);
    expect(history.undo('ab')).toBe('b');
  });

  it('ignores amend when there is no step', () => {
    const history = new CommandHistory<string>();
    const listener = vi.fn();
    history.subscribe(listener);

    history.amend((entry) => ({ apply: () => 'x', revert: entry.revert }));

    expect(history.canUndo).toBe(false);
    expect(listener).not.toHaveBeenCalled();
  });
});
