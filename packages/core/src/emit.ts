export interface LumbreEventOptions {
  bubbles?: boolean;
  composed?: boolean;
  cancelable?: boolean;
}

export function emit<T>(
  host: EventTarget,
  type: string,
  detail?: T,
  options: LumbreEventOptions = {},
): CustomEvent<T> {
  const event = new CustomEvent<T>(type, {
    detail,
    bubbles: options.bubbles ?? true,
    composed: options.composed ?? true,
    cancelable: options.cancelable ?? false,
  });

  host.dispatchEvent(event);
  return event;
}
