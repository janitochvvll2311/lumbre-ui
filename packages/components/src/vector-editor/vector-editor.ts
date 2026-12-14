import { html, nothing, svg } from 'lit';
import { defineElement } from '@lumbre-ui/core';
import { CommandHistory } from '@lumbre-ui/core/history';
import { msg } from '@lumbre-ui/core/i18n';
import { EditorShellElement } from '../editor/editor-shell.js';
import { editorShellStyles } from '../editor/editor-shell.styles.js';
import {
  findVectorObject,
  gridPath,
  moveObject,
  replaceVectorObject,
  resizeObject,
  rotateObject,
  type VectorDocument,
  type VectorObject,
} from './vector-model.js';
import { vectorEditorStyles } from './vector-editor.styles.js';

interface DragState {
  mode: 'move' | 'resize' | 'rotate';
  id: string;
  startX: number;
  startY: number;
  startAngle: number;
  origin: VectorObject;
  before: VectorDocument;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function transformOf(object: VectorObject): string {
  const rotation = object.rotation ?? 0;
  return `translate(${round(object.x)} ${round(object.y)}) rotate(${round(rotation)} ${round(
    object.width / 2,
  )} ${round(object.height / 2)})`;
}

/**
 * A lightweight vector canvas editor with selection, transforms, snapping and
 * undo/redo history.
 *
 * The document is plain JSON (`{ width, height, objects }`) and can be
 * rendered to SVG. Pointer drags move, resize or rotate objects; the object
 * list provides a keyboard-accessible alternative. Editing is disabled while
 * `readonly` is set. The element does not load or save anything: it emits
 * `lm-input`, `lm-change` and `lm-save` so the application owns persistence.
 *
 * @summary Vector object canvas editor with snapping and history.
 *
 * @customElement lm-vector-editor
 *
 * @part surface - The workspace wrapper.
 * @part tools - Undo, redo and delete toolbar.
 * @part canvas - Focusable pointer and keyboard canvas.
 * @part objects-panel - Object list panel.
 * @part objects - Object list.
 * @part object - One object selector.
 * @part status-info - Selected object and object count.
 *
 * @cssprop --lm-vector-bg - Canvas backdrop.
 * @cssprop --lm-vector-grid - Grid line color.
 * @cssprop --lm-vector-fill - Default fill color.
 * @cssprop --lm-vector-stroke - Default stroke color.
 * @cssprop --lm-vector-selection - Selection outline and handles.
 *
 * @fires lm-input - Emitted when an edit changes the document. Detail: `{ value }`.
 * @fires lm-change - Emitted when a drag or keyboard edit commits. Detail: `{ value }`.
 * @fires lm-save - Emitted on Ctrl/Cmd+S. Detail: `{ value }`.
 * @fires lm-selection-change - Emitted when the selected object changes. Detail: `{ id, object }`.
 */
export class LmVectorEditor extends EditorShellElement {
  static styles = [editorShellStyles, vectorEditorStyles];

  static properties = {
    ...EditorShellElement.properties,
    value: { attribute: false },
    snap: { type: Number },
    angleSnap: { attribute: 'angle-snap', type: Number },
    grid: { type: Boolean, reflect: true },
    selectedId: { state: true },
  };

  /** Current vector document. */
  declare value: VectorDocument;
  /** Grid step for moving and resizing; `0` disables position snapping. */
  declare snap: number;
  /** Angle step in degrees for rotation; `0` disables angle snapping. */
  declare angleSnap: number;
  /** Shows the document grid when `snap` is positive. */
  declare grid: boolean;
  /** Currently selected object id, or `null`. */
  declare selectedId: string | null;

  private readonly history = new CommandHistory<VectorDocument>({ limit: 100 });
  private drag?: DragState;

  constructor() {
    super();
    this.value = { width: 320, height: 200, objects: [] };
    this.snap = 8;
    this.angleSnap = 15;
    this.grid = true;
    this.selectedId = null;
  }

  protected override shouldRenderStatus(): boolean {
    return true;
  }

  protected override renderStatusContent() {
    const count = this.value?.objects.length ?? 0;
    const selected = findVectorObject(this.value, this.selectedId);
    return html`<slot name="status"></slot>
      <span part="status-info">
        ${msg('Objects', { id: 'vectorEditor.objects' })}:
        ${count}${selected ? ` · ${selected.id}` : ''}
      </span>`;
  }

  protected override requestSave(): void {
    this.emit('lm-save', { value: this.value });
  }

  /** Selects an object by id, or clears selection with `null`. */
  select(id: string | null): void {
    if (this.selectedId === id) return;
    this.selectedId = id;
    this.emit('lm-selection-change', {
      id,
      object: findVectorObject(this.value, id) ?? null,
    });
  }

  /** Reverts the last committed change. */
  undo(): void {
    if (this.readonly || !this.history.canUndo) return;
    this.value = this.history.undo(this.value);
    this.dirty = true;
    this.emit('lm-input', { value: this.value });
    this.emit('lm-change', { value: this.value });
    this.requestUpdate();
  }

  /** Reapplies the last undone change. */
  redo(): void {
    if (this.readonly || !this.history.canRedo) return;
    this.value = this.history.redo(this.value);
    this.dirty = true;
    this.emit('lm-input', { value: this.value });
    this.emit('lm-change', { value: this.value });
    this.requestUpdate();
  }

  /** Deletes the selected object and records one history step. */
  deleteSelected(): void {
    if (this.readonly || this.selectedId === null) return;
    const id = this.selectedId;
    if (!findVectorObject(this.value, id)) return;
    const before = this.value;
    const next: VectorDocument = {
      ...this.value,
      objects: this.value.objects.filter((object) => object.id !== id),
    };
    this.commit(next, 'delete', before);
    this.selectedId = null;
    this.emit('lm-selection-change', { id: null, object: null });
  }

  private commit(next: VectorDocument, label: string, before: VectorDocument): void {
    this.history.execute({ label, apply: () => next, revert: () => before }, before);
    this.value = next;
    this.dirty = true;
    this.emit('lm-input', { value: next });
    this.emit('lm-change', { value: next });
    this.requestUpdate();
  }

  private pointFromEvent(event: PointerEvent): { x: number; y: number } | null {
    const canvas = this.renderRoot.querySelector<HTMLElement>('[part="canvas"]');
    const svgElement = this.renderRoot.querySelector<SVGSVGElement>('svg');
    if (!canvas || !svgElement) return null;
    const rect = svgElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const width = this.value.width || 1;
    const height = this.value.height || 1;
    return {
      x: ((event.clientX - rect.left) / rect.width) * width,
      y: ((event.clientY - rect.top) / rect.height) * height,
    };
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (this.readonly) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as Element | null;
    const handle = target?.closest<SVGElement>('[data-handle]')?.dataset.handle;
    const objectId =
      target?.closest<Element>('[data-object-id]')?.getAttribute('data-object-id') ?? null;
    const id = handle ? this.selectedId : objectId;
    if (!id) {
      if (target?.closest('[part="canvas"]')) this.select(null);
      return;
    }
    const object = findVectorObject(this.value, id);
    if (!object) return;
    if (this.selectedId !== id) this.select(id);
    const point = this.pointFromEvent(event) ?? { x: 0, y: 0 };
    const centerX = object.x + object.width / 2;
    const centerY = object.y + object.height / 2;
    this.drag = {
      mode: handle === 'resize' || handle === 'rotate' ? handle : 'move',
      id,
      startX: point.x,
      startY: point.y,
      startAngle: Math.atan2(point.y - centerY, point.x - centerX),
      origin: object,
      before: this.value,
    };
    event.preventDefault();
    this.renderRoot
      .querySelector<HTMLElement>('[part="canvas"]')
      ?.setPointerCapture?.(event.pointerId);
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.drag || this.readonly) return;
    const point = this.pointFromEvent(event) ?? { x: this.drag.startX, y: this.drag.startY };
    const dx = point.x - this.drag.startX;
    const dy = point.y - this.drag.startY;
    let next: VectorObject;
    if (this.drag.mode === 'resize') {
      next = resizeObject(
        this.drag.origin,
        this.drag.origin.width + dx,
        this.drag.origin.height + dy,
        this.snap,
      );
    } else if (this.drag.mode === 'rotate') {
      const centerX = this.drag.origin.x + this.drag.origin.width / 2;
      const centerY = this.drag.origin.y + this.drag.origin.height / 2;
      const angle = Math.atan2(point.y - centerY, point.x - centerX);
      const delta = ((angle - this.drag.startAngle) * 180) / Math.PI;
      next = rotateObject(
        this.drag.origin,
        (this.drag.origin.rotation ?? 0) + delta,
        this.angleSnap,
      );
    } else {
      next = moveObject(this.drag.origin, dx, dy, this.snap);
    }
    this.value = replaceVectorObject(this.value, next);
    this.dirty = true;
    this.emit('lm-input', { value: this.value });
    this.requestUpdate();
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (!this.drag) return;
    const drag = this.drag;
    this.drag = undefined;
    this.renderRoot
      .querySelector<HTMLElement>('[part="canvas"]')
      ?.releasePointerCapture?.(event.pointerId);
    if (JSON.stringify(this.value) === JSON.stringify(drag.before)) return;
    const after = this.value;
    this.history.execute(
      { label: drag.mode, apply: () => after, revert: () => drag.before },
      drag.before,
    );
    this.emit('lm-change', { value: after });
    this.requestUpdate();
  };

  private readonly handlePointerCancel = (event: PointerEvent): void => {
    if (!this.drag) return;
    const drag = this.drag;
    this.drag = undefined;
    this.renderRoot
      .querySelector<HTMLElement>('[part="canvas"]')
      ?.releasePointerCapture?.(event.pointerId);
    this.value = drag.before;
    this.requestUpdate();
  };

  private readonly handleCanvasKeyDown = (event: KeyboardEvent): void => {
    const key = event.key;
    const mod = event.metaKey || event.ctrlKey;
    if (mod && key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if (mod && key.toLowerCase() === 'y') {
      event.preventDefault();
      this.redo();
      return;
    }
    if (key === 'Escape') {
      this.select(null);
      return;
    }
    if (!this.selectedId || this.readonly) return;
    if (key === 'Delete' || key === 'Backspace') {
      event.preventDefault();
      this.deleteSelected();
      return;
    }
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const direction = arrows[key];
    if (!direction) return;
    event.preventDefault();
    const object = findVectorObject(this.value, this.selectedId);
    if (!object) return;
    const step = this.snap > 0 ? this.snap : event.shiftKey ? 10 : 1;
    const before = this.value;
    const next = replaceVectorObject(
      this.value,
      moveObject(object, direction[0] * step, direction[1] * step, this.snap),
    );
    if (JSON.stringify(before) === JSON.stringify(next)) return;
    this.commit(next, 'move', before);
  };

  private typeLabel(type: VectorObject['type']): string {
    if (type === 'ellipse') return msg('Ellipse', { id: 'vectorEditor.typeEllipse' });
    if (type === 'path') return msg('Path', { id: 'vectorEditor.typePath' });
    return msg('Rectangle', { id: 'vectorEditor.typeRect' });
  }

  private renderShape(object: VectorObject, selected: boolean) {
    const fill = object.fill ?? nothing;
    const stroke = object.stroke ?? nothing;
    const strokeWidth = object.strokeWidth ?? nothing;
    const className =
      object.fill === undefined && object.stroke === undefined ? 'shape shape-default' : 'shape';
    const body =
      object.type === 'ellipse'
        ? svg`<ellipse
            class=${className}
            data-object-id=${object.id}
            fill=${fill}
            stroke=${stroke}
            stroke-width=${strokeWidth}
            cx=${round(object.width / 2)}
            cy=${round(object.height / 2)}
            rx=${round(object.width / 2)}
            ry=${round(object.height / 2)}
          ></ellipse>`
        : object.type === 'path'
          ? svg`<path
              class=${className}
              data-object-id=${object.id}
              fill=${object.fill === undefined ? 'none' : fill}
              stroke=${stroke}
              stroke-width=${strokeWidth}
              d=${object.path ?? ''}
            ></path>`
          : svg`<rect
              class=${className}
              data-object-id=${object.id}
              fill=${fill}
              stroke=${stroke}
              stroke-width=${strokeWidth}
              width=${round(object.width)}
              height=${round(object.height)}
            ></rect>`;
    return svg`<g transform=${transformOf(object)}>
      ${body}
      ${selected ? this.renderSelection(object) : nothing}
    </g>`;
  }

  private renderSelection(object: VectorObject) {
    const w = round(object.width);
    const h = round(object.height);
    return svg`
      <rect class="selection" data-selection=${object.id} width=${w} height=${h}></rect>
      <rect
        class="handle handle-resize"
        data-handle="resize"
        x=${round(object.width - 5)}
        y=${round(object.height - 5)}
        width="10"
        height="10"
      ></rect>
      <line
        class="selection"
        x1=${round(object.width / 2)}
        y1="0"
        x2=${round(object.width / 2)}
        y2="-18"
      ></line>
      <circle
        class="handle handle-rotate"
        data-handle="rotate"
        cx=${round(object.width / 2)}
        cy="-18"
        r="6"
      ></circle>
    `;
  }

  protected override renderSurface() {
    const document = this.value ?? { width: 320, height: 200, objects: [] };
    const grid = this.grid ? gridPath(document.width, document.height, this.snap) : '';
    const label = this.label || msg('Vector canvas', { id: 'vectorEditor.canvas' });
    return html`<div part="surface" class="workspace">
      <div class="stage-wrap">
        <div part="tools" class="tools">
          <button
            part="undo"
            class="tool"
            type="button"
            ?disabled=${this.readonly || !this.history.canUndo}
            @click=${() => this.undo()}
          >
            ${msg('Undo', { id: 'vectorEditor.undo' })}
          </button>
          <button
            part="redo"
            class="tool"
            type="button"
            ?disabled=${this.readonly || !this.history.canRedo}
            @click=${() => this.redo()}
          >
            ${msg('Redo', { id: 'vectorEditor.redo' })}
          </button>
          <button
            part="delete"
            class="tool"
            type="button"
            ?disabled=${this.readonly || this.selectedId === null}
            @click=${() => this.deleteSelected()}
          >
            ${msg('Delete', { id: 'vectorEditor.delete' })}
          </button>
        </div>
        <div
          part="canvas"
          class="canvas"
          role="application"
          tabindex="0"
          aria-label=${label}
          @keydown=${this.handleCanvasKeyDown}
          @pointerdown=${this.handlePointerDown}
          @pointermove=${this.handlePointerMove}
          @pointerup=${this.handlePointerUp}
          @pointercancel=${this.handlePointerCancel}
        >
          <svg
            viewBox=${`0 0 ${document.width} ${document.height}`}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
            focusable="false"
          >
            ${grid ? svg`<path class="grid" d=${grid}></path>` : nothing}
            ${document.objects.map((object) => this.renderShape(object, object.id === this.selectedId))}
          </svg>
        </div>
      </div>
      <div part="objects-panel" class="objects-panel">
        <p class="objects-title">${msg('Objects', { id: 'vectorEditor.objects' })}</p>
        ${
          document.objects.length > 0
            ? html`<ul
                part="objects"
                class="objects"
                aria-label=${msg('Objects', { id: 'vectorEditor.objects' })}
              >
                ${document.objects.map(
                  (object) =>
                    html`<li>
                      <button
                        part="object"
                        class="object"
                        type="button"
                        data-object-id=${object.id}
                        aria-pressed=${object.id === this.selectedId ? 'true' : 'false'}
                        @click=${() => this.select(object.id)}
                      >
                        ${this.typeLabel(object.type)} ${object.id}
                      </button>
                    </li>`,
                )}
              </ul>`
            : html`<p class="empty">${msg('No objects', { id: 'vectorEditor.empty' })}</p>`
        }
      </div>
    </div>`;
  }
}

defineElement('lm-vector-editor', LmVectorEditor);

declare global {
  interface HTMLElementTagNameMap {
    'lm-vector-editor': LmVectorEditor;
  }
}
