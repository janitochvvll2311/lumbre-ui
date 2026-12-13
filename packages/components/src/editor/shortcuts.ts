/** Actions shared by the editor shell and the code editor. */
export type EditorShortcut = 'save' | 'indent' | 'outdent' | 'completions';

/** Minimal keyboard event shape so shortcut resolution stays DOM-free. */
export interface EditorShortcutEvent {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  defaultPrevented?: boolean;
}

/** Options that change which shortcuts are active. */
export interface EditorShortcutOptions {
  /** Resolves Ctrl/Cmd+S to `save`. Defaults to true. */
  save?: boolean;
  /** Resolves Ctrl/Cmd+Space to `completions`. Defaults to false. */
  completions?: boolean;
  /** `focus` leaves Tab to the browser. Defaults to `indent`. */
  tabBehavior?: 'indent' | 'focus';
}

/**
 * Resolves a keyboard event to an editor action.
 *
 * Alt combinations and already-prevented events are never claimed. Modifier
 * shortcuts are checked before Tab so Ctrl+Tab and similar combinations keep
 * their native behavior.
 */
export function resolveEditorShortcut(
  event: EditorShortcutEvent,
  options: EditorShortcutOptions = {},
): EditorShortcut | undefined {
  if (event.defaultPrevented || event.altKey) return undefined;

  const primary = Boolean(event.ctrlKey || event.metaKey);
  if (primary && event.key.toLowerCase() === 's') {
    return options.save === false ? undefined : 'save';
  }
  if (primary && event.key === ' ') {
    return options.completions ? 'completions' : undefined;
  }
  if (!primary && event.key === 'Tab' && options.tabBehavior !== 'focus') {
    return event.shiftKey ? 'outdent' : 'indent';
  }

  return undefined;
}
