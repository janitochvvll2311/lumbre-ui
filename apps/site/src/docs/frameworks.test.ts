import { describe, expect, it } from 'vitest';
import { generateVariants, isComponentUsage, isTabbedExample } from './frameworks.js';

function variant(source: string, id: 'html' | 'lit' | 'react' | 'vue'): string {
  return generateVariants(source).find((item) => item.id === id)?.code ?? '';
}

describe('generateVariants', () => {
  it('returns the four framework variants in tab order', () => {
    expect(generateVariants('<lm-button>Save</lm-button>').map((item) => item.label)).toEqual([
      'HTML',
      'Lit',
      'React',
      'Vue',
    ]);
  });

  it('keeps the authored HTML as-is', () => {
    const source = '<lm-button variant="outline">Save</lm-button>';
    expect(variant(source, 'html')).toBe(source);
  });

  it('wraps the source in a Lit html template and escapes it', () => {
    const lit = variant('<lm-button>Save</lm-button>', 'lit');

    expect(lit).toContain("import { html } from 'lit';");
    expect(lit).toContain('html`');
    expect(lit).toContain('  <lm-button>Save</lm-button>');
    expect(lit).toContain('`;');
  });

  it('escapes backticks and interpolation in Lit templates', () => {
    const lit = variant('<p>Use `code` and ${value}</p>', 'lit');

    expect(lit).toContain('\\`code\\`');
    expect(lit).toContain('\\${value}');
  });

  it('converts custom elements and native attributes for React', () => {
    const react = variant(
      '<lm-button class="primary" variant="outline" loading><span slot="icon-start">+</span>Add account</lm-button>',
      'react',
    );

    expect(react).toContain("import { Button } from '@lumbre-ui/react';");
    expect(react).toContain('export function Example()');
    expect(react).toContain('<Button className="primary" variant="outline" loading>');
    expect(react).toContain('<span slot="icon-start">+</span>');
    expect(react).toContain('Add account');
    expect(react).toContain('</Button>');
  });

  it('self-closes React components and void elements', () => {
    const react = variant('<lm-input label="Name"></lm-input><br>', 'react');

    expect(react).toContain('<Input label="Name" />');
    expect(react).toContain('<br />');
  });

  it('wraps multiple React roots in a fragment', () => {
    const react = variant('<lm-button>Save</lm-button><lm-button>Cancel</lm-button>', 'react');

    expect(react).toContain('<>');
    expect(react).toContain('</>');
  });

  it('converts CSS declarations into a React style object', () => {
    const react = variant('<lm-card style="color: red; --gap: 1rem"></lm-card>', 'react');

    expect(react).toContain("style={{ color: 'red', '--gap': '1rem' }}");
  });

  it('keeps semicolons inside style values', () => {
    const react = variant(
      '<lm-card style="background: url(data:image/png;base64,AAA); color: red"></lm-card>',
      'react',
    );

    expect(react).toContain(
      "style={{ background: 'url(data:image/png;base64,AAA)', color: 'red' }}",
    );
  });

  it('omits invalid style values instead of emitting a string prop', () => {
    const react = variant('<lm-card style="not-a-declaration"></lm-card>', 'react');

    expect(react).not.toContain('style=');
  });

  it('escapes JSX-sensitive text', () => {
    const react = variant('<lm-badge>A &amp; B {x}</lm-badge>', 'react');

    expect(react).toContain("A &amp; B {'{'}x{'}'}");
  });

  it('generates a Vue SFC with wrapper imports', () => {
    const vue = variant('<lm-button>Save</lm-button>', 'vue');

    expect(vue).toContain('<script setup lang="ts">');
    expect(vue).toContain("import { Button } from '@lumbre-ui/vue';");
    expect(vue).toContain('<template>');
    expect(vue).toContain('  <Button>Save</Button>');
    expect(vue).toContain('</template>');
  });

  it('groups native slot attributes into Vue template slots', () => {
    const vue = variant(
      '<lm-dialog label="Confirm"><lm-button slot="footer">Save</lm-button></lm-dialog>',
      'vue',
    );

    expect(vue).toContain('<Dialog label="Confirm">');
    expect(vue).toContain('<template #footer>');
    expect(vue).toContain('<Button>Save</Button>');
    expect(vue).toContain("import { Button, Dialog } from '@lumbre-ui/vue';");
    expect(vue).not.toContain('slot="footer"');
  });

  it('keeps empty non-boolean attributes in Vue', () => {
    const vue = variant('<lm-input label="Name" value=""></lm-input>', 'vue');

    expect(vue).toContain('value=""');
  });

  it('uses camelCase component properties in React and Vue', () => {
    const source = '<lm-input help-text="Hint" error-message="Required"></lm-input>';

    expect(variant(source, 'react')).toContain('<Input helpText="Hint" errorMessage="Required" />');
    expect(variant(source, 'vue')).toContain('<Input helpText="Hint" errorMessage="Required" />');
  });

  it('keeps ARIA attributes verbatim', () => {
    const react = variant('<lm-button aria-label="Close"></lm-button>', 'react');

    expect(react).toContain('aria-label="Close"');
  });

  it('emits explicit boolean values as bindings', () => {
    const source = '<lm-file-picker dropzone="false"></lm-file-picker>';

    expect(variant(source, 'react')).toContain('<FilePicker dropzone={false} />');
    expect(variant(source, 'vue')).toContain('<FilePicker :dropzone="false" />');
  });

  it('emits numeric properties as bindings', () => {
    const source = '<lm-file-picker max-files="5" max-size="5242880"></lm-file-picker>';

    expect(variant(source, 'react')).toContain('<FilePicker maxFiles={5} maxSize={5242880} />');
    expect(variant(source, 'vue')).toContain('<FilePicker :maxFiles="5" :maxSize="5242880" />');
  });

  it('detects component usage and ignores API-only HTML', () => {
    expect(isComponentUsage('<lm-button>Save</lm-button>')).toBe(true);
    expect(isComponentUsage('<div class="demo"></div>')).toBe(false);
  });

  it('leaves usage fences with inline scripts as HTML-only', () => {
    expect(isTabbedExample('<lm-button>Save</lm-button>')).toBe(true);
    expect(isTabbedExample('<lm-dialog><script>open()</script></lm-dialog>')).toBe(false);
    expect(isTabbedExample('<div>Static</div>')).toBe(false);
  });
});
