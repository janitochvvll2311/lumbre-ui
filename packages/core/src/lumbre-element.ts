import { LitElement } from 'lit';
import { emit, type LumbreEventOptions } from './emit.js';

export abstract class LumbreElement extends LitElement {
  protected emit<T>(
    type: string,
    detail?: T,
    options?: LumbreEventOptions,
  ): CustomEvent<T> {
    return emit(this, type, detail, options);
  }
}
