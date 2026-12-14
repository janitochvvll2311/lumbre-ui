/** Wires a button to show a target element that exposes `show()`. */
export function wireOpen(buttonId: string, targetId: string): void {
  const button = document.querySelector(buttonId);
  const target = document.querySelector<HTMLElement & { show(): void }>(targetId);
  button?.addEventListener('click', () => target?.show());
}

/** Wires a button to hide a target element that exposes `hide()`. */
export function wireClose(buttonId: string, targetId: string): void {
  const button = document.querySelector(buttonId);
  const target = document.querySelector<HTMLElement & { hide(): void }>(targetId);
  button?.addEventListener('click', () => target?.hide());
}
