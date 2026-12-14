import { afterEach, describe, expect, it, vi } from 'vitest';
import './vector-editor.js';
import type { LmVectorEditor } from './vector-editor.js';
import type { VectorDocument } from './vector-model.js';

function createEditor(): LmVectorEditor {
  const editor = document.createElement('lm-vector-editor') as LmVectorEditor;
  editor.label = 'Shapes';
  editor.value = {
    width: 320,
    height: 200,
    objects: [
      { id: 'box', type: 'rect', x: 24, y: 24, width: 96, height: 64 },
      { id: 'oval', type: 'ellipse', x: 160, y: 80, width: 80, height: 48 },
    ],
  };
  document.body.append(editor);
  return editor;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('lm-vector-editor', () => {
  it('renders objects, selection and toolbar state', async () => {
    const editor = createEditor();
    await editor.updateComplete;

    expect(editor.shadowRoot?.querySelectorAll('svg [data-object-id]')).toHaveLength(2);
    expect(editor.shadowRoot?.querySelectorAll('li button[part~="object"]')).toHaveLength(2);
    expect(editor.shadowRoot?.querySelector('[part~="undo"]')?.hasAttribute('disabled')).toBe(true);

    editor.shadowRoot?.querySelector<HTMLButtonElement>('button[data-object-id="box"]')?.click();
    await editor.updateComplete;
    expect(editor.selectedId).toBe('box');
    expect(editor.shadowRoot?.querySelector('[data-selection="box"]')).not.toBeNull();
    expect(editor.shadowRoot?.querySelector('[data-handle="resize"]')).not.toBeNull();
  });

  it('moves the selected object with the keyboard, snapping to the grid', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    editor.select('box');
    await editor.updateComplete;
    const onChange = vi.fn();
    editor.addEventListener('lm-change', onChange);

    const canvas = editor.shadowRoot?.querySelector<HTMLElement>('[part~="canvas"]');
    canvas?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    await editor.updateComplete;
    const moved = editor.value.objects.find((object) => object.id === 'box');
    expect(moved?.x).toBe(32);
    expect(onChange).toHaveBeenCalledOnce();
    expect(editor.shadowRoot?.querySelector('[part~="undo"]')?.hasAttribute('disabled')).toBe(
      false,
    );
  });

  it('deletes, undoes and redoes committed edits', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    editor.select('oval');
    await editor.updateComplete;
    const onSelection = vi.fn();
    editor.addEventListener('lm-selection-change', onSelection);

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="delete"]')?.click();
    await editor.updateComplete;
    expect(editor.value.objects.map((object) => object.id)).toEqual(['box']);
    expect(editor.selectedId).toBeNull();
    expect(onSelection).toHaveBeenCalled();

    editor.undo();
    await editor.updateComplete;
    expect(editor.value.objects).toHaveLength(2);
    editor.redo();
    await editor.updateComplete;
    expect(editor.value.objects).toHaveLength(1);
  });

  it('respects readonly, emits save detail and supports path objects', async () => {
    const editor = createEditor();
    editor.value = {
      width: 320,
      height: 200,
      objects: [
        { id: 'draw', type: 'path', x: 10, y: 10, width: 50, height: 50, path: 'M0 0L50 50' },
      ],
    };
    editor.readonly = true;
    await editor.updateComplete;
    expect(editor.shadowRoot?.querySelector('path[data-object-id="draw"]')).not.toBeNull();
    expect(editor.shadowRoot?.querySelector('[part~="undo"]')?.hasAttribute('disabled')).toBe(true);

    const onSave = vi.fn();
    editor.addEventListener('lm-save', onSave);
    editor.shadowRoot
      ?.querySelector<HTMLElement>('[part~="base"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ detail: { value: expect.objectContaining({ width: 320 }) } }),
    );
  });

  it('adds, duplicates, edits and removes objects through the tools', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    const before = editor.value.objects.length;

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="add-rect"]')?.click();
    await editor.updateComplete;
    expect(editor.value.objects).toHaveLength(before + 1);
    expect(editor.selectedId).toBe('rect-1');
    expect(editor.shadowRoot?.querySelector('[part~="inspector"]')).not.toBeNull();

    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="add-ellipse"]')?.click();
    editor.shadowRoot?.querySelector<HTMLButtonElement>('[part~="add-ellipse"]')?.click();
    await editor.updateComplete;
    expect(editor.value.objects.some((object) => object.id === 'ellipse-2')).toBe(true);

    editor.addObject('path');
    await editor.updateComplete;
    const path = editor.value.objects.find((object) => object.type === 'path');
    expect(path?.path).toContain('M');

    editor.select('box');
    editor.duplicateSelected();
    await editor.updateComplete;
    const duplicateId = editor.selectedId;
    expect(duplicateId).not.toBe('box');
    expect(editor.value.objects.some((object) => object.id === duplicateId)).toBe(true);

    editor.updateSelected({ x: 48, width: 120, fill: '#ff0000', rotation: 45 });
    await editor.updateComplete;
    const edited = editor.value.objects.find((object) => object.id === duplicateId);
    expect(edited).toMatchObject({ x: 48, width: 120, fill: '#ff0000', rotation: 45 });

    const pathObject = editor.value.objects.find((object) => object.type === 'path');
    if (pathObject) {
      editor.select(pathObject.id);
      editor.updateSelected({ path: 'M0 0L20 20' });
      expect(editor.value.objects.find((object) => object.id === pathObject.id)?.path).toBe(
        'M0 0L20 20',
      );
    }
  });

  it('exports, imports and loads documents with history reset', async () => {
    const editor = createEditor();
    await editor.updateComplete;
    editor.addObject('rect');
    const json = editor.toJSON();
    expect(JSON.parse(json).objects).toHaveLength(3);
    expect(editor.exportSvg()).toContain('<svg');

    const onLoad = vi.fn();
    editor.addEventListener('lm-load', onLoad);
    expect(editor.importJSON(json)).toBe(true);
    expect(onLoad).toHaveBeenCalled();
    expect(editor.value.objects).toHaveLength(3);
    expect(editor.dirty).toBe(false);

    expect(editor.importJSON('{bad')).toBe(false);
    expect(editor.error).toContain('Could not open');
  });

  it('keeps the document passed by the consumer immutable', async () => {
    const editor = createEditor();
    const original: VectorDocument = editor.value;
    await editor.updateComplete;
    editor.select('box');
    const canvas = editor.shadowRoot?.querySelector<HTMLElement>('[part~="canvas"]');
    canvas?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(original.objects[0]?.y).toBe(24);
    expect(editor.value.objects[0]?.y).toBe(32);
  });
});
