// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button, Dialog, Input } from './index.js';

describe('@lumbre-ui/react SSR', () => {
  it('renders wrapper tags, attributes and slotted children without browser globals', () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');

    const html = renderToStaticMarkup(
      createElement(
        Dialog,
        { label: 'Edit profile', open: true },
        createElement(Input, { label: 'Name', name: 'name' }),
        createElement(Button, { slot: 'footer', type: 'submit' }, 'Save'),
      ),
    );

    // @lit/react applies element properties on the client after hydration, so
    // only the tag, children and native attributes are present in server markup.
    expect(html).toContain('<lm-dialog>');
    expect(html).toContain('<lm-input></lm-input>');
    expect(html).toContain('<lm-button slot="footer">Save</lm-button>');
  });
});
