// @vitest-environment node

import { describe, expect, it } from 'vitest';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { resetIdCounter } from '@lumbre-ui/core';
import { Button, Dialog, Input } from './index.js';

describe('@lumbre-ui/vue SSR', () => {
  it('renders wrapper tags, attributes and named slots without browser globals', async () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');

    resetIdCounter();
    const app = createSSRApp({
      render: () =>
        h(
          Dialog,
          { label: 'Edit profile', open: true },
          {
            default: () => h(Input, { label: 'Name', name: 'name' }),
            footer: () => h(Button, { type: 'submit' }, { default: () => 'Save' }),
          },
        ),
    });

    const html = await renderToString(app);

    expect(html).toContain('<lm-dialog');
    expect(html).toContain('label="Edit profile"');
    expect(html).toContain('<lm-input');
    expect(html).toContain('label="Name"');
    expect(html).toContain('name="name"');
    expect(html).toContain('slot="footer"');
    expect(html).toContain('Save');
  });
});
