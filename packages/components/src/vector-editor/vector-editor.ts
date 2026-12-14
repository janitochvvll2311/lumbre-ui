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
  normalizeVectorDocument,
  replaceVectorObject,
  resizeObject,
  rotateObject,
  serializeVectorDocument,
  snapValue,
  vectorDocumentToSvg,
  type VectorDocument,
  type VectorObject,
  type VectorObjectType,
} from './vector-model.js';
import { vectorEditorStyles } from './vector-editor.styles.js';

interface Point {
  x: number;
  y: number;
}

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
 * A lightweight vector canvas editor with selection, transforms, snapping,
 * history, property editing and JSON open/save.
 *
 * The document is plain JSON (`{ width, height, objects }`) and can be
 * rendered to SVG. Pointer drags move, resize or rotate objects; the add tools
 * create rectangles, ellipses and paths; the inspector edits geometry, colors
 * and path data. The object list and keyboard provide an accessible
 * alternative to pointer hit-testing. Save emits `lm-save` and downloads the
 * JSON unless the event is prevented; open reads a JSON file.
 *
 * @summary Vector object canvas editor with tools, inspector and history.
 *
 * @customElement lm-vector-editor
 *
 * @part surface - The workspace wrapper.
 * @part tools - Add, duplicate, delete, history, open and save toolbar.
 * @part add-rect - Add rectangle button.
 * @part add-ellipse - Add ellipse button.
 * @part draw-path - Draw or finish path button.
 * @part duplicate - Duplicate selected object button.
 * @part delete - Delete selected object button.
 * @part undo - Undo button.
 * @part redo - Redo button.
 * @part open - Open JSON document button.
 * @part save - Save JSON document button.
 * @part file-input - Hidden JSON file input.
 * @part canvas - Focusable pointer and keyboard canvas.
 * @part objects-panel - Object list and inspector panel.
 * @part objects - Object list.
 * @part object - One object selector.
 * @part inspector - Selected object property editor.
 * @part status-info - Selected object and object count.
 *
 * @cssprop --lm-vector-bg - Canvas backdrop.
 * @cssprop --lm-vector-grid - Grid line color.
 * @cssprop --lm-vector-fill - Default fill color.
 * @cssprop --lm-vector-stroke - Default stroke color.
 * @cssprop --lm-vector-selection - Selection outline and handles.
 *
 * @fires lm-input - Emitted when an edit changes the document. Detail: `{ value }`.
 * @fires lm-change - Emitted when an edit commits. Detail: `{ value }`.
 * @fires lm-save - Emitted on Save or Ctrl/Cmd+S. Detail: `{ value }`; cancelable to skip download.
 * @fires lm-load - Emitted after opening a valid document. Detail: `{ value }`.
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
    filename: { type: String },
    selectedId: { state: true },
    drawing: { state: true },
    draftPoints: { state: true },
  };

  /** Current vector document. */
  declare value: VectorDocument;
  /** Grid step for moving and resizing; `0` disables position snapping. */
  declare snap: number;
  /** Angle step in degrees for rotation; `0` disables angle snapping. */
  declare angleSnap: number;
  /** Shows the document grid when `snap` is positive. */
  declare grid: boolean;
  /** Download file name used by Save and Ctrl/Cmd+S. */
  declare filename: string;
  /** Currently selected object id, or `null`. */
  declare selectedId: string | null;

  private readonly history = new CommandHistory<VectorDocument>({ limit: 100 });
  private drag?: DragState;
  private drawing = false;
  private draftPoints: Point[] = [];

  constructor() {
    super();
    this.value = { width: 320, height: 200, objects: [] };
    this.snap = 8;
    this.angleSnap = 15;
    this.grid = true;
    this.filename = 'vector-document.json';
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
    const event = this.emit('lm-save', { value: this.value }, { cancelable: true });
    if (!event.defaultPrevented) this.downloadDocument();
  }

  private downloadDocument(): void {
    const view = this.ownerDocument?.defaultView;
    if (!view?.Blob || !view.URL?.createObjectURL) return;
    const blob = new view.Blob([serializeVectorDocument(this.value)], {
      type: 'application/json',
    });
    const url = view.URL.createObjectURL(blob);
    const anchor = this.ownerDocument.createElement('a');
    anchor.href = url;
    anchor.download = this.filename || 'vector-document.json';
    anchor.click();
    view.URL.revokeObjectURL(url);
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

  private nextId(prefix: string): string {
    let index = 1;
    while (this.value.objects.some((object) => object.id === `${prefix}-${index}`)) {
      index += 1;
    }
    return `${prefix}-${index}`;
  }

  /** Adds a shape near the center of the document and selects it. */
  addObject(type: VectorObjectType = 'rect'): void {
    if (this.readonly) return;
    const document = normalizeVectorDocument(this.value) ?? {
      width: 320,
      height: 200,
      objects: [],
    };
    const width = type === 'ellipse' ? 80 : 96;
    const height = type === 'path' ? 64 : 64;
    const offset = (document.objects.length % 5) * 16;
    const x = snapValue(
      Math.min(Math.max(16 + offset, 0), Math.max(0, document.width - width)),
      this.snap,
    );
    const y = snapValue(
      Math.min(Math.max(16 + offset, 0), Math.max(0, document.height - height)),
      this.snap,
    );
    const object: VectorObject = {
      id: this.nextId(type === 'rect' ? 'rect' : type),
      type,
      x,
      y,
      width,
      height,
      ...(type === 'path' ? { path: 'M0 32L24 0L64 16L96 32L64 64L16 48Z' } : {}),
    };
    const before = this.value;
    const next: VectorDocument = { ...document, objects: [...document.objects, object] };
    this.commit(next, 'add', before);
    this.select(object.id);
  }

  /** Duplicates the selected object offset by 16 units. */
  duplicateSelected(): void {
    if (this.readonly || this.selectedId === null) return;
    const object = findVectorObject(this.value, this.selectedId);
    if (!object) return;
    const copy: VectorObject = {
      ...object,
      id: this.nextId(object.type),
      x: snapValue(object.x + 16, this.snap),
      y: snapValue(object.y + 16, this.snap),
    };
    const before = this.value;
    const objects = [...this.value.objects];
    const index = objects.findIndex((entry) => entry.id === object.id);
    objects.splice(index + 1, 0, copy);
    const next: VectorDocument = { ...this.value, objects };
    this.commit(next, 'duplicate', before);
    this.select(copy.id);
  }

  /** Updates one or more properties of the selected object. */
  updateSelected(patch: Partial<VectorObject>): void {
    if (this.readonly || this.selectedId === null) return;
    const current = findVectorObject(this.value, this.selectedId);
    if (!current) return;
    const clean: Partial<VectorObject> = { ...patch };
    if (typeof clean.x === 'number' && !Number.isFinite(clean.x)) delete clean.x;
    if (typeof clean.y === 'number' && !Number.isFinite(clean.y)) delete clean.y;
    if (typeof clean.width === 'number' && !Number.isFinite(clean.width)) delete clean.width;
    if (typeof clean.height === 'number' && !Number.isFinite(clean.height)) delete clean.height;
    if (typeof clean.rotation === 'number' && !Number.isFinite(clean.rotation)) {
      delete clean.rotation;
    }
    const merged: VectorObject = { ...current, ...clean };
    const next = normalizeVectorDocument({
      ...this.value,
      objects: this.value.objects.map((object) => (object.id === current.id ? merged : object)),
    });
    if (!next) return;
    if (JSON.stringify(next) === JSON.stringify(normalizeVectorDocument(this.value))) return;
    this.commit(next, 'edit', this.value);
  }

  /** Loads a document, clears history and selection and marks it clean. */
  load(document: VectorDocument): boolean {
    const normalized = normalizeVectorDocument(document);
    if (!normalized) return false;
    this.cancelPath();
    this.drag = undefined;
    this.value = normalized;
    this.selectedId = null;
    this.history.clear();
    this.dirty = false;
    this.error = '';
    this.emit('lm-load', { value: normalized });
    this.requestUpdate();
    return true;
  }

  /** Serializes the current document as pretty JSON. */
  toJSON(): string {
    return serializeVectorDocument(this.value);
  }

  /** Parses and loads a JSON document. Returns false when invalid. */
  importJSON(text: string): boolean {
    try {
      const parsed: unknown = JSON.parse(text);
      const normalized = normalizeVectorDocument(parsed);
      if (!normalized) throw new Error('invalid document');
      return this.load(normalized);
    } catch {
      this.error = msg('Could not open the document', { id: 'vectorEditor.openError' });
      this.requestUpdate();
      return false;
    }
  }

  /** Renders the current document as standalone SVG markup. */
  exportSvg(): string {
    return vectorDocumentToSvg(this.value, this.label);
  }

  /** Starts an interactive path drawing mode. */
  startPath(): void {
    if (this.readonly) return;
    this.drawing = true;
    this.draftPoints = [];
    this.select(null);
  }

  /** Finishes the current path drawing and adds it as a path object. */
  finishPath(): void {
    if (!this.drawing) return;
    const points = this.draftPoints;
    if (points.length < 2) {
      this.cancelPath();
      return;
    }
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys);
    const width = Math.max(1, maxX - minX);
    const height = Math.max(1, maxY - minY);
    const d = points
      .map(
        (point, index) =>
          `${index === 0 ? 'M' : 'L'}${round(point.x - minX)} ${round(point.y - minY)}`,
      )
      .join(' ');
    const object: VectorObject = {
      id: this.nextId('path'),
      type: 'path',
      x: snapValue(minX, this.snap),
      y: snapValue(minY, this.snap),
      width,
      height,
      path: d,
    };
    this.drawing = false;
    this.draftPoints = [];
    const before = this.value;
    const next: VectorDocument = { ...this.value, objects: [...this.value.objects, object] };
    this.commit(next, 'draw-path', before);
    this.select(object.id);
  }

  /** Cancels the path drawing mode without creating an object. */
  cancelPath(): void {
    this.drawing = false;
    this.draftPoints = [];
  }

  private commit(next: VectorDocument, label: string, before: VectorDocument): void {
    this.history.execute({ label, apply: () => next, revert: () => before }, before);
    this.value = next;
    this.dirty = true;
    this.emit('lm-input', { value: next });
    this.emit('lm-change', { value: next });
    this.requestUpdate();
  }

  private pointFromEvent(event: { clientX: number; clientY: number }): Point | null {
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
    if (this.drawing) {
      const point = this.pointFromEvent(event);
      if (point) this.draftPoints = [...this.draftPoints, point];
      event.preventDefault();
      return;
    }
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
    try {
      this.renderRoot
        .querySelector<HTMLElement>('[part="canvas"]')
        ?.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic or inactive pointers cannot be captured.
    }
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (this.drawing || !this.drag || this.readonly) return;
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
    try {
      this.renderRoot
        .querySelector<HTMLElement>('[part="canvas"]')
        ?.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore pointers that were never captured.
    }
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
    try {
      this.renderRoot
        .querySelector<HTMLElement>('[part="canvas"]')
        ?.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore pointers that were never captured.
    }
    this.value = drag.before;
    this.requestUpdate();
  };

  private readonly handleDoubleClick = (event: MouseEvent): void => {
    if (!this.drawing) return;
    event.preventDefault();
    this.finishPath();
  };

  private readonly handleCanvasKeyDown = (event: KeyboardEvent): void => {
    const key = event.key;
    if (this.drawing) {
      if (key === 'Enter') {
        event.preventDefault();
        this.finishPath();
        return;
      }
      if (key === 'Escape') {
        event.preventDefault();
        this.cancelPath();
        return;
      }
    }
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

  private readonly handleFileInput = async (event: Event): Promise<void> => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.importJSON(await file.text());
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

  private renderDraft() {
    if (!this.drawing || this.draftPoints.length === 0) return nothing;
    const d = this.draftPoints
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${round(point.x)} ${round(point.y)}`)
      .join(' ');
    return svg`<g class="draft">
      <path class="draft-path" d=${d}></path>
      ${this.draftPoints.map(
        (point) =>
          svg`<circle class="draft-point" cx=${round(point.x)} cy=${round(point.y)} r="3"></circle>`,
      )}
    </g>`;
  }

  private renderInspector(selected: VectorObject | undefined) {
    if (!selected) {
      return html`<p class="empty">
        ${msg('Select an object to edit its properties', { id: 'vectorEditor.noSelection' })}
      </p>`;
    }
    const numberField = (
      label: string,
      key: 'x' | 'y' | 'width' | 'height' | 'rotation' | 'strokeWidth',
      value: number,
      min?: number,
    ) =>
      html`<label part="field-${key}" class="field">
        <span>${label}</span>
        <input
          type="number"
          step="1"
          min=${min ?? nothing}
          .value=${String(round(value))}
          ?disabled=${this.readonly}
          @change=${(event: Event) => {
            const input = event.target as HTMLInputElement;
            const number = Number(input.value);
            if (Number.isFinite(number))
              this.updateSelected({ [key]: number } as Partial<VectorObject>);
          }}
        />
      </label>`;
    return html`<div part="inspector" class="inspector">
      <p class="panel-title">${msg('Properties', { id: 'vectorEditor.properties' })}</p>
      <div class="fields">
        ${numberField(msg('X', { id: 'vectorEditor.x' }), 'x', selected.x)}
        ${numberField(msg('Y', { id: 'vectorEditor.y' }), 'y', selected.y)}
        ${numberField(msg('Width', { id: 'vectorEditor.width' }), 'width', selected.width, 1)}
        ${numberField(msg('Height', { id: 'vectorEditor.height' }), 'height', selected.height, 1)}
        ${numberField(msg('Rotation', { id: 'vectorEditor.rotation' }), 'rotation', selected.rotation ?? 0)}
        ${numberField(
          msg('Stroke width', { id: 'vectorEditor.strokeWidth' }),
          'strokeWidth',
          selected.strokeWidth ?? 1.5,
          0,
        )}
      </div>
      <label part="field-fill" class="field">
        <span>${msg('Fill', { id: 'vectorEditor.fill' })}</span>
        <input
          type="text"
          .value=${selected.fill ?? ''}
          ?disabled=${this.readonly}
          @change=${(event: Event) => {
            const value = (event.target as HTMLInputElement).value.trim();
            this.updateSelected({ fill: value || undefined });
          }}
        />
      </label>
      <label part="field-stroke" class="field">
        <span>${msg('Stroke', { id: 'vectorEditor.stroke' })}</span>
        <input
          type="text"
          .value=${selected.stroke ?? ''}
          ?disabled=${this.readonly}
          @change=${(event: Event) => {
            const value = (event.target as HTMLInputElement).value.trim();
            this.updateSelected({ stroke: value || undefined });
          }}
        />
      </label>
      ${
        selected.type === 'path'
          ? html`<label part="field-path" class="field">
              <span>${msg('Path data', { id: 'vectorEditor.pathData' })}</span>
              <textarea
                rows="3"
                .value=${selected.path ?? ''}
                ?disabled=${this.readonly}
                @change=${(event: Event) =>
                  this.updateSelected({ path: (event.target as HTMLTextAreaElement).value })}
              ></textarea>
            </label>`
          : nothing
      }
    </div>`;
  }

  protected override renderSurface() {
    const document = this.value ?? { width: 320, height: 200, objects: [] };
    const selected = findVectorObject(document, this.selectedId);
    const grid = this.grid ? gridPath(document.width, document.height, this.snap) : '';
    const label = this.label || msg('Vector canvas', { id: 'vectorEditor.canvas' });
    return html`<div part="surface" class="workspace">
      <div class="stage-wrap">
        <div part="tools" class="tools">
          <button
            part="add-rect"
            class="tool"
            type="button"
            ?disabled=${this.readonly}
            @click=${() => this.addObject('rect')}
          >
            ${msg('Add rectangle', { id: 'vectorEditor.addRect' })}
          </button>
          <button
            part="add-ellipse"
            class="tool"
            type="button"
            ?disabled=${this.readonly}
            @click=${() => this.addObject('ellipse')}
          >
            ${msg('Add ellipse', { id: 'vectorEditor.addEllipse' })}
          </button>
          <button
            part="draw-path"
            class="tool"
            type="button"
            aria-pressed=${this.drawing ? 'true' : 'false'}
            ?disabled=${this.readonly}
            @click=${() => (this.drawing ? this.finishPath() : this.startPath())}
          >
            ${
              this.drawing
                ? msg('Finish path', { id: 'vectorEditor.finishPath' })
                : msg('Draw path', { id: 'vectorEditor.drawPath' })
            }
          </button>
          <button
            part="duplicate"
            class="tool"
            type="button"
            ?disabled=${this.readonly || this.selectedId === null}
            @click=${() => this.duplicateSelected()}
          >
            ${msg('Duplicate', { id: 'vectorEditor.duplicate' })}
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
            part="open"
            class="tool"
            type="button"
            ?disabled=${this.readonly}
            @click=${() =>
              this.renderRoot.querySelector<HTMLInputElement>('[part="file-input"]')?.click()}
          >
            ${msg('Open', { id: 'vectorEditor.open' })}
          </button>
          <input
            part="file-input"
            class="file-input"
            type="file"
            accept="application/json,.json"
            @change=${this.handleFileInput}
          />
          <button part="save" class="tool" type="button" @click=${() => this.requestSave()}>
            ${msg('Save', { id: 'vectorEditor.save' })}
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
          @dblclick=${this.handleDoubleClick}
        >
          <svg
            viewBox=${`0 0 ${document.width} ${document.height}`}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
            focusable="false"
          >
            ${grid ? svg`<path class="grid" d=${grid}></path>` : nothing}
            ${document.objects.map((object) => this.renderShape(object, object.id === this.selectedId))}
            ${this.renderDraft()}
          </svg>
        </div>
      </div>
      <div part="objects-panel" class="objects-panel">
        <p class="panel-title">${msg('Objects', { id: 'vectorEditor.objects' })}</p>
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
        ${this.renderInspector(selected)}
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
